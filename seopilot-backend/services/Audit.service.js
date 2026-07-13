import Project from "../models/Project.models.js";
import Audit from "../models/Audit.model.js";
import Notification from "../models/Notification.models.js";
import { getPageSpeed } from "./PageSpeed.service.js";
import { buildSimulatedMetrics } from "./SeoMetrics.service.js";
import { assessAiVisibility } from "./AiVisibility.service.js";
import { getOnPage } from "./OnPage.service.js";
import { collectOverallInsights } from "./OverallInsights.service.js";
import { generateRecommendationsFromIssues } from "./RecommendationGenerator.service.js";
import { collectAllCompetitorSnapshots } from "./CompetitorCollector.service.js";
import { diffBacklinks } from "./BacklinkDiff.service.js";
import { domainOf } from "./OverallInsights.service.js"; // if you exported it, or inline the same helper here
import { collectLocalSocialData } from "./LocalSocialCollector.service.js";
import { collectKeywordSnapshots } from "./KeywordCollector.service.js";
import { getFullBacklinksProfile } from "./Backlinks.service.js";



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

    // Real on-page signals parsed from the live HTML (falls back to simulated).
    const keywordTerms = (project.keywords || []).map((k) => (typeof k === 'string' ? k : k.term));
    const crawled = await getOnPage(project.liveUrl, keywordTerms);
    const onPage = crawled ?? {
        title: project.name || '',
        titleLength: (project.name || '').length,
        metaDescription: '',
        metaLength: 0,
        canonical: '',
        headings: { h1: 1, h2: 3, h3: 4, h4: 0, h5: 0, h6: 0 },
        imageCount: 8,
        imagesMissingAlt: 2,
        wordCount: sim.content.wordCountAvg,
        hasSitemap: false,
        hasRobots: false,
        keywordCounts: keywordTerms.slice(0, 10).map((term) => ({ term, count: 0 })),
    };
    const onPageSource = crawled ? 'crawled' : 'simulated';

    // AI visibility (Claude when configured, else simulated).
    const ai = await assessAiVisibility(project, sim.aiVisibility);

    /* ------------------------------- scoring ------------------------------- */
    const avgPosition = keywordsForAudit.length
        ? +(keywordsForAudit.reduce((s, k) => s + k.position, 0) / keywordsForAudit.length).toFixed(1)
        : sim.traffic.avgPosition;
    // then use `avgPosition` instead of `sim.traffic.avgPosition` when building the traffic block passed to Audit.create()

    const scores = {
        technical: clamp(lighthouse.seo * 0.5 + cwvScore(coreWebVitals) * 0.5),
        performance: clamp(lighthouse.performance),
        content: clamp(sim.content.score),
        onPage: clamp(lighthouse.seo * 0.6 + lighthouse.accessibility * 0.4),
        traffic: clamp(wl(avgPosition) * 0.6 + Math.min(sim.traffic.ctr * 8, 100) * 0.4),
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
    // On-page issues derived from the real crawl.
    if (!onPage.title) {
        issues.push({ id: 'op_title', category: 'onPage', severity: 'critical', title: 'Missing <title> tag', description: 'The page has no title tag — this is a primary ranking and SERP-display signal.', howToFix: 'Add a unique, keyword-rich <title> of 50–60 characters to every page.', impact: 85 });
    } else if (onPage.titleLength > 60 || onPage.titleLength < 20) {
        issues.push({ id: 'op_title_len', category: 'onPage', severity: 'warning', title: 'Title length is not optimal', description: `Title is ${onPage.titleLength} characters (ideal 50–60).`, howToFix: 'Rewrite the title to sit between 50 and 60 characters so it isn\'t truncated in search results.', impact: 40 });
    }
    if (!onPage.metaDescription) {
        issues.push({ id: 'op_meta', category: 'onPage', severity: 'warning', title: 'Missing meta description', description: 'No meta description found — Google will auto-generate a snippet you don\'t control.', howToFix: 'Add a compelling 140–160 character meta description that includes the primary keyword.', impact: 55 });
    }
    if (onPage.headings?.h1 === 0) {
        issues.push({ id: 'op_h1', category: 'onPage', severity: 'critical', title: 'No H1 heading', description: 'The page is missing an H1, weakening topical clarity for search engines.', howToFix: 'Add exactly one descriptive H1 that states the page\'s main topic.', impact: 65 });
    } else if (onPage.headings?.h1 > 1) {
        issues.push({ id: 'op_h1_multi', category: 'onPage', severity: 'notice', title: `Multiple H1 headings (${onPage.headings.h1})`, description: 'More than one H1 can dilute the page\'s primary topic signal.', howToFix: 'Use a single H1 and demote the rest to H2/H3.', impact: 25 });
    }
    if (onPage.imagesMissingAlt > 0) {
        issues.push({ id: 'op_alt', category: 'onPage', severity: 'notice', title: `${onPage.imagesMissingAlt} image(s) missing alt text`, description: 'Alt text improves accessibility and image-search visibility.', howToFix: 'Add descriptive alt attributes to every meaningful image.', impact: 30 });
    }
    if (!onPage.hasSitemap) {
        issues.push({ id: 'op_sitemap', category: 'technical', severity: 'warning', title: 'No XML sitemap detected', description: 'A sitemap at /sitemap.xml helps search engines discover all your pages.', howToFix: 'Generate and publish an XML sitemap and submit it in Search Console.', impact: 45 });
    }
    issues.sort((a, b) => (b.impact || 0) - (a.impact || 0));

    /* ------------------------------ persist -------------------------------- */

    // Prefer LLM-authored outreach scripts when Claude produced them.
    // const localSocial = {
    //     ...sim.localSocial,
    //     ...(ai.outreachScripts?.length ? { outreachScripts: ai.outreachScripts } : {}),
    // };
    // ...inside runAudit, replace the current localSocial construction:
    const localSocialResult = await collectLocalSocialData(project, sim.localSocial, project.defaultCountry || "US", project.defaultLanguage || "en");
    const localSocial = {
        ...localSocialResult.data,
        ...(ai.outreachScripts?.length ? { outreachScripts: ai.outreachScripts } : {}),
    };

    const ownDomain = domainOf(project.liveUrl);
    const currentOwnDomains = await diffBacklinks(project, "own", null, ownDomain, project.lastBacklinkSourceDomains || []);
    await Project.findByIdAndUpdate(project._id, { $set: { lastBacklinkSourceDomains: currentOwnDomains } });

    const rankedKeywords = await collectKeywordSnapshots(project, project.defaultCountry || "US", project.defaultLanguage || "en");
    const keywordsForAudit = rankedKeywords.length > 0 ? rankedKeywords : sim.keywords;
    const keywordsSource = rankedKeywords.length > 0 ? "dataforseo" : "simulated";

    const realBacklinks = await getFullBacklinksProfile(domain);
    const backlinksForAudit = realBacklinks ?? sim.backlinks;
    const backlinksSource = realBacklinks ? "dataforseo" : "simulated";


    const sources = {
        technical: technicalSource,
        performance: technicalSource,
        coreWebVitals: technicalSource,
        onPage: onPageSource,
        content: 'simulated',
        traffic: 'simulated',
        competitors: 'simulated',
        keywords: keywordsSource,
        backlinks: backlinksSource,
        localSocial: localSocialResult.source,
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
        keywords: keywordsForAudit,
        competitors: sim.competitors,
        aiVisibility: ai.aiVisibility,
        onPage,
        backlinks: backlinksForAudit,
        localSocial,
        issues,
        recommendations: ai.recommendations,
        sources,
    });

    await collectOverallInsights(project, project.defaultCountry || "US", project.defaultLanguage || "en");
    await collectAllCompetitorSnapshots(project, project.defaultCountry || "US", project.defaultLanguage || "en");
    await generateRecommendationsFromIssues(project, audit, project.defaultCountry?.toLowerCase() || "us", project.defaultLanguage?.toLowerCase() || "en");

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
