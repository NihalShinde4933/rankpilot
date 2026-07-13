import redis from "../config/redis.config.js";
import Audit from "../models/Audit.model.js";
import Recommendation from "../models/Recommendation.model.js";
import Notification from "../models/Notification.models.js";
import Project from "../models/Project.models.js";
import { hubKey } from "../utils/hubCacheKeys.utils.js";
import BacklinkEvent from "../models/BacklinkEvent.models.js";

const safeJson = (str, fallback) => {
    try { return JSON.parse(str); } catch { return fallback; }
};

export const GetControlHubController = async (req, res) => {
    try {
        const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        const country = (req.query.country || "us").toLowerCase();
        const language = (req.query.language || "en").toLowerCase();
        const projectId = project._id.toString();

        // --- 1. Scores (Redis-first, fall back to latest Mongo audit) ---
        let scores = safeJson(await redis.get(hubKey(projectId, country, language, "scores")), null);
        const latestAudit = await Audit.findOne({ project: project._id }).sort({ createdAt: -1 });
        if (!scores && latestAudit) {
            scores = { overall: latestAudit.overallScore, ...latestAudit.scores };
        }

        // --- 2. Score trend (Mongo history, scoped) ---
        const history = await Audit.find({ project: project._id })
            .sort({ createdAt: 1 })
            .limit(90)
            .select("overallScore createdAt")
            .lean();
        const scoreTrend = history.map((a) => ({ date: a.createdAt, overall: a.overallScore }));
        // TODO: overlay competitor lines once CompetitorSnapshot collection exists

        // --- 3. Priorities (Redis-cached top 5, source of truth Mongo) ---
        let priorities = safeJson(await redis.get(hubKey(projectId, country, language, "priorities")), null);
        if (!priorities) {
            const top = await Recommendation.find({ project: project._id, country, language, status: "open" })
                .sort({ impactScore: -1 })
                .limit(5)
                .lean();
            priorities = top.map((r) => ({
                id: r._id, title: r.title, reason: r.reason, category: r.category,
                impactScore: r.impactScore, status: r.status,
            }));
            await redis.set(hubKey(projectId, country, language, "priorities"), JSON.stringify(priorities), { EX: 600 });
        }

        // --- 4. Opportunity feed ---

        let opportunityFeed = safeJson(await redis.get(hubKey(projectId, country, language, "opportunities")), null);
        if (!opportunityFeed) {
            const notes = await Notification.find({ project: project._id })
                .sort({ createdAt: -1 })
                .limit(20)
                .lean();
            const noteItems = notes.map((n) => ({
                id: n._id, type: n.type, summary: n.message, createdAt: n.createdAt,
            }));

            const events = await BacklinkEvent.find({ project: project._id })
                .sort({ createdAt: -1 })
                .limit(20)
                .lean();
            const eventItems = events.map((e) => ({
                id: e._id,
                type: e.type === "lost" ? "backlink_lost" : "backlink_gained",
                summary: e.subjectType === "competitor"
                    ? `${e.competitorDomain} ${e.type} a backlink from ${e.sourceDomain} (authority ${e.sourceAuthority})`
                    : `Your site ${e.type} a backlink from ${e.sourceDomain} (authority ${e.sourceAuthority})`,
                createdAt: e.createdAt,
            }));

            opportunityFeed = [...noteItems, ...eventItems]
                .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
                .slice(0, 20);

            await redis.set(hubKey(projectId, country, language, "opportunities"), JSON.stringify(opportunityFeed), { EX: 600 });
        }

        // --- 5. Critical issues count ---
        let criticalIssuesCount = await redis.get(hubKey(projectId, country, language, "criticalCount"));
        if (criticalIssuesCount == null) {
            criticalIssuesCount = latestAudit ? latestAudit.issues.filter((i) => i.severity === "critical").length : 0;
            await redis.set(hubKey(projectId, country, language, "criticalCount"), String(criticalIssuesCount), { EX: 3600 });
        } else {
            criticalIssuesCount = parseInt(criticalIssuesCount, 10);
        }

        // --- 6. Traffic (GSC-aware; graceful fallback) ---
        // const gscConnected = !!project.integrations?.gsc?.connected;
        // const traffic = gscConnected
        //     ? { gscConnected: true, data: null /* TODO: pull from GSC service once built */ }
        //     : { gscConnected: false, message: "Connect Google Search Console to see real traffic, impressions, clicks, and CTR for this site.", data: null };
        const gscConnected = !!project.integrations?.gsc?.connected;
        let traffic;
        if (gscConnected) {
            const { getSearchAnalytics } = await import("../services/GSC.service.js");
            const series = await getSearchAnalytics(project.liveUrl, 30);
            traffic = { gscConnected: true, data: series };
        } else {
            traffic = { gscConnected: false, message: "Add our service account email to your Search Console property to see real traffic data.", data: null };
        }




        // --- 7. Overall insights (authority/RD/organic+paid keywords) ---
        // TODO: wire to backlinks/summary + dataforseo_labs/domain_rank_overview,
        // cached per {project, country, language}. Placeholder shape below.
        // const overallInsights = safeJson(
        //     await redis.get(hubKey(projectId, country, language, "overallInsights")),
        //     { authorityScore: null, referringDomains: null, organicTraffic: null, organicKeywords: null, paidKeywords: null }
        // );
        // --- 7. Overall insights (Redis-first, live-fetch on miss) ---
        let overallInsights = safeJson(await redis.get(hubKey(projectId, country, language, "overallInsights")), null);
        if (!overallInsights) {
            // Cache miss for this country/language combo — fetch live, then it's cached for next time.
            const { collectOverallInsights } = await import("../services/OverallInsights.service.js");
            overallInsights = await collectOverallInsights(project, country.toUpperCase(), language);
        }

        // --- 8. AI Visibility summary ---
        const aiVisibility = latestAudit
            ? {
                mentions: latestAudit.aiVisibility?.mentions?.length ?? 0,
                citedPages: 0, // TODO once llm_mentions/top_pages is wired
                engines: latestAudit.aiVisibility?.engines ?? [],
                estimated: latestAudit.sources?.aiVisibility !== "claude",
                detailLink: `/dashboard/${projectId}/ai-visibility`,
            }
            : null;

        return res.status(200).json({
            status: "success",
            scores: scores || null,
            scoreTrend,
            priorities,
            opportunityFeed,
            criticalIssuesCount,
            traffic,
            overallInsights,
            technical: { summary: latestAudit ? { performance: latestAudit.lighthouse } : null, detailLink: `/dashboard/${projectId}/audit` },
            onPage: { summary: latestAudit ? latestAudit.onPage : null, detailLink: `/dashboard/${projectId}/audit` },
            aiVisibility,
        });
    } catch (error) {
        return res.status(500).json({ message: `Failed to load control hub: ${error.message}`, success: false });
    }
};