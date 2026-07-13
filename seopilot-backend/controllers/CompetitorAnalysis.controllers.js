import Project from "../models/Project.models.js";
import CompetitorSnapshot from "../models/CompetitorSnapshot.model.js";
import BacklinkEvent from "../models/BacklinkEvent.models.js";
import Audit from "../models/Audit.model.js";

const ownedProject = (req) => Project.findOne({ _id: req.params.id, owner: req.user._id });

/**
 * @GetCompetitorAnalysisController — GET /projects/:id/competitor-analysis
 * Aggregates: latest snapshot per competitor (for the Overview comparison),
 * historical trend per competitor (for Backlink Comparison line charts), and
 * recent high-authority backlink events (for the opportunity table).
 */
export const GetCompetitorAnalysisController = async (req, res) => {
    try {
        const project = await ownedProject(req);
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        const country = (req.query.country || "us").toLowerCase();
        const language = (req.query.language || "en").toLowerCase();

        const competitors = project.competitors || [];
        const latestAudit = await Audit.findOne({ project: project._id }).sort({ createdAt: -1 });

        // Latest snapshot per competitor (for the Overview cards/bar comparison).
        const overview = await Promise.all(
            competitors.map(async (c) => {
                const latest = await CompetitorSnapshot.findOne({
                    project: project._id, competitorDomain: c.domain, country, language,
                }).sort({ date: -1 }).lean();

                return {
                    domain: c.domain,
                    authorityScore: latest?.authorityScore ?? null,
                    referringDomains: latest?.referringDomains ?? null,
                    organicTraffic: latest?.organicTraffic ?? null,
                    organicKeywords: latest?.organicKeywords ?? null,
                    lastUpdated: latest?.date ?? null,
                };
            })
        );

        // Your own project's numbers, for the same comparison row.
        const ownRow = {
            domain: "You",
            authorityScore: null, // pulled from Control Hub's overallInsights cache normally; omitted here to avoid duplicating that fetch
            referringDomains: null,
            organicTraffic: null,
            organicKeywords: null,
        };
        if (latestAudit) {
            ownRow.organicKeywords = latestAudit.keywords?.length ?? null;
        }

        // Historical trend per competitor (for Backlink Comparison line chart).
        const trends = await Promise.all(
            competitors.map(async (c) => {
                const history = await CompetitorSnapshot.find({
                    project: project._id, competitorDomain: c.domain, country, language,
                }).sort({ date: 1 }).limit(90).select("date authorityScore referringDomains").lean();

                return {
                    domain: c.domain,
                    series: history.map((h) => ({ date: h.date, authorityScore: h.authorityScore, referringDomains: h.referringDomains })),
                };
            })
        );

        // Recent backlink events — both your own and competitors', for the opportunity table.
        const events = await BacklinkEvent.find({ project: project._id })
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();

        const opportunities = events
            .filter((e) => e.subjectType === "competitor" && e.type === "lost")
            .map((e) => ({
                id: e._id,
                competitorDomain: e.competitorDomain,
                sourceDomain: e.sourceDomain,
                sourceAuthority: e.sourceAuthority,
                detectedAt: e.detectedAt,
                contactUrl: `https://${e.sourceDomain}/contact`, // best-effort guess; refine later with a real contact-finder
            }));

        return res.status(200).json({
            status: "success",
            overview: [ownRow, ...overview],
            trends,
            opportunities,
            competitorCount: competitors.length,
        });
    } catch (error) {
        return res.status(500).json({ message: `Failed to load competitor analysis: ${error.message}`, success: false });
    }
};