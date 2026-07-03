import Project from "../models/Project.models.js";
import Audit from "../models/Audit.models.js";
import Notification from "../models/Notification.models.js";
import { getPageSpeed } from "./PageSpeed.service.js";
import { buildSimulatedMetrics } from "./SeoMetrics.service.js";
import { assessAiVisibility } from "./AiVisibility.service.js";

const clamp = (n, lo = 0, hi = 100) => Math.max(lo, Math.min(hi, Math.round(n)));
const wl = (n) => (n < 25 ? 100 : n < 50 ? 75 : n < 100 ? 50 : n < 200 ? 25 : 10); // rank → score

/** Blend Core Web Vitals ratings into a 0-100 technical health contribution. */
const cwvScore = (cwv) => {
    if (!cwv) return 60;
    const rate = (r) => (r === 'good' ? 100 : r === 'needs-improvement' ? 60 : r === 'poor' ? 25 : 65);
    const parts = ['lcp', 'cls', 'inp', 'fcp', 'ttfb'].map((k) => rate(cwv[k]?.rating));
    return parts.reduce((a, b) => a + b, 0) / parts.length;
};

/**
 * @runAudit
 * Orchestrates one full audit: real PageSpeed + simulated metrics + AI
 * visibility, scores everything, persists a snapshot, updates the project's
 * live metrics, and emits notifications on meaningful score changes.
 *
 * @param {object} project   A Mongoose Project document (or plain object with _id, owner...).
 * @param {'manual'|'scheduled'|'initial'} trigger
 * @returns the saved Audit document.
 */
export const runAudit = async (project, trigger = 'manual') => {
    const sim = buildSimulatedMetrics(project);

    // Real technical data (mobile strategy); falls back gracefully to null.
    const psi = await getPageSpeed(project.liveUrl, 'mobile');

    const lighthouse = psi?.lighthouse ?? {
        performance: clamp(45 + (sim.authority % 40)),
        seo: clamp(60 + (sim.authority % 35)),
        accessibility: clamp(55 + (sim.authority % 40)),
        bestPractices: clamp(60 + (sim.authority % 35)),
    };
    const coreWebVitals = psi?.coreWebVitals ?? {
        lcp: { value: 2.8, rating: 'needs-improvement' },
        cls: { value: 0.08, rating: 'good' },
        inp: { value: 220, rating: 'needs-improvement' },
        fcp: { value: 1.9, rating: 'needs-improvement' },
        ttfb: { value: 700, rating: 'good' },
    };
    const technicalSource = psi ? 'pagespeed' : 'simulated';

    // AI visibility (Claude when configured, else simulated).
    const ai = await assessAiVisibility(project, sim.aiVisibility);

    /* ------------------------------- scoring ------------------------------- */
    const scores = {
        technical: clamp(lighthouse.seo * 0.5 + cwvScore(coreWebVitals) * 0.5),
        performance: clamp(lighthouse.performance),
        content: clamp(sim.content.score),
        onPage: clamp(lighthouse.seo * 0.6 + lighthouse.accessibility * 0.4),
        traffic: clamp(wl(sim.traffic.avgPosition) * 0.6 + Math.min(sim.traffic.ctr * 8, 100) * 0.4),
        aiVisibility: clamp(ai.aiVisibility.score),
    };
    const overallScore = clamp(
        scores.technical * 0.22 +
        scores.performance * 0.18 +
        scores.content * 0.18 +
        scores.onPage * 0.14 +
        scores.traffic * 0.16 +
        scores.aiVisibility * 0.12
    );

    /* ------------------------------- issues -------------------------------- */
    const issues = [...(psi?.issues ?? [])];
    if (coreWebVitals.lcp?.rating === 'poor') {
        issues.push({ id: 'cwv_lcp', category: 'performance', severity: 'critical', title: 'Largest Contentful Paint is slow', description: `LCP is ${coreWebVitals.lcp.value}s (target < 2.5s).`, howToFix: 'Optimize the largest above-the-fold image/text: compress and preload it, use a CDN, and reduce render-blocking resources.', impact: 80 });
    }
    if (lighthouse.seo < 90) {
        issues.push({ id: 'lh_seo', category: 'onPage', severity: lighthouse.seo < 70 ? 'critical' : 'warning', title: 'On-page SEO can be improved', description: `Lighthouse SEO score is ${lighthouse.seo}/100.`, howToFix: 'Ensure every page has a unique title & meta description, valid canonical tags, descriptive alt text, and a crawlable link structure.', impact: 60 });
    }
    if (sim.content.thinPages > 0) {
        issues.push({ id: 'thin_content', category: 'content', severity: 'warning', title: `${sim.content.thinPages} thin-content pages`, description: 'Pages with little unique content dilute topical authority.', howToFix: 'Expand or consolidate thin pages; aim for comprehensive, intent-matching content of 800+ words where relevant.', impact: 45 });
    }
    if (scores.aiVisibility < 50) {
        issues.push({ id: 'ai_low', category: 'aiVisibility', severity: 'notice', title: 'Low visibility in AI answer engines', description: `Estimated AI share of voice is ${ai.aiVisibility.sharePct}%.`, howToFix: 'Publish authoritative, well-structured, citable content and earn mentions on high-authority sites.', impact: 40 });
    }
    issues.sort((a, b) => (b.impact || 0) - (a.impact || 0));

    /* ------------------------------ persist -------------------------------- */
    const sources = {
        technical: technicalSource,
        performance: technicalSource,
        coreWebVitals: technicalSource,
        content: 'simulated',
        traffic: 'simulated',
        competitors: 'simulated',
        keywords: 'simulated',
        aiVisibility: ai.source,
    };

    const audit = await Audit.create({
        project: project._id,
        owner: project.owner,
        trigger,
        overallScore,
        scores,
        coreWebVitals,
        lighthouse,
        traffic: sim.traffic,
        content: sim.content,
        keywords: sim.keywords,
        competitors: sim.competitors,
        aiVisibility: ai.aiVisibility,
        issues,
        recommendations: ai.recommendations,
        sources,
    });

    // Keep the dashboard cards live with the latest headline numbers.
    await Project.findByIdAndUpdate(project._id, {
        $set: {
            'metrics.liveRank': Math.round(sim.traffic.avgPosition),
            'metrics.searchImpression': sim.traffic.impressions,
            'metrics.ctr': sim.traffic.ctr,
            'metrics.traffic': sim.traffic.visits,
        },
    });

    await emitNotifications(project, audit);
    return audit;
};

/**
 * Compares this audit to the previous one and writes notifications for the
 * completion + any meaningful overall-score movement.
 */
async function emitNotifications(project, audit) {
    const previous = await Audit.findOne({
        project: project._id,
        _id: { $ne: audit._id },
    }).sort({ createdAt: -1 });

    const notes = [{
        owner: project.owner,
        project: project._id,
        type: 'audit_complete',
        severity: 'info',
        title: `Audit complete for ${project.name}`,
        message: `Overall SEO health is ${audit.overallScore}/100.`,
        meta: { auditId: audit._id, score: audit.overallScore },
    }];

    if (previous) {
        const delta = audit.overallScore - previous.overallScore;
        if (delta <= -5) {
            notes.push({
                owner: project.owner, project: project._id, type: 'score_drop', severity: 'warning',
                title: `SEO score dropped ${Math.abs(delta)} points`,
                message: `${project.name} fell from ${previous.overallScore} to ${audit.overallScore}. Review the latest issues.`,
                meta: { from: previous.overallScore, to: audit.overallScore, delta },
            });
        } else if (delta >= 5) {
            notes.push({
                owner: project.owner, project: project._id, type: 'score_gain', severity: 'success',
                title: `SEO score improved ${delta} points`,
                message: `${project.name} rose from ${previous.overallScore} to ${audit.overallScore}. Nice work!`,
                meta: { from: previous.overallScore, to: audit.overallScore, delta },
            });
        }
    }

    const critical = audit.issues.filter((i) => i.severity === 'critical').length;
    if (critical > 0) {
        notes.push({
            owner: project.owner, project: project._id, type: 'issue', severity: 'critical',
            title: `${critical} critical SEO issue${critical > 1 ? 's' : ''} found`,
            message: `${project.name} has ${critical} critical issue${critical > 1 ? 's' : ''} needing attention.`,
            meta: { count: critical },
        });
    }

    await Notification.insertMany(notes);
}
