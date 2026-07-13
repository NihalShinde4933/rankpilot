import Project from "../models/Project.models.js";
import Audit from "../models/Audit.model.js";
import { getKeywordIdeas } from "../services/KeywordIdeas.service.js";
import { generateContentBrief } from "../services/ContentBrief.service.js";

const ownedProject = (req) => Project.findOne({ _id: req.params.id, owner: req.user._id });

/** @GetContentIdeasController — GET /projects/:id/content-ideas?country=&language= */
export const GetContentIdeasController = async (req, res) => {
    try {
        const project = await ownedProject(req);
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        const country = req.query.country || "US";
        const language = req.query.language || "en";
        const seedKeywords = project.keywords?.length ? project.keywords : [project.name];

        const ideas = await getKeywordIdeas(seedKeywords, country, language, 30);

        return res.status(200).json({ status: "success", ideas });
    } catch (error) {
        return res.status(500).json({ message: `Failed to load content ideas: ${error.message}`, success: false });
    }
};

/** @GenerateBriefController — POST /projects/:id/content-brief  body: { keyword, intent } */
export const GenerateBriefController = async (req, res) => {
    try {
        const { keyword, intent } = req.body;
        if (!keyword) return res.status(400).json({ message: "keyword is required.", success: false });

        const project = await ownedProject(req);
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        const brief = await generateContentBrief(project, keyword, intent);
        if (!brief) return res.status(503).json({ message: "Live brief generation unavailable — check ANTHROPIC_API_KEY.", success: false });

        return res.status(200).json({ status: "success", brief });
    } catch (error) {
        return res.status(500).json({ message: `Failed to generate brief: ${error.message}`, success: false });
    }
};

/** @GetPageOptimizerController — GET /projects/:id/page-optimizer  reuses the latest audit's onPage data. */
export const GetPageOptimizerController = async (req, res) => {
    try {
        const project = await ownedProject(req);
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        const latestAudit = await Audit.findOne({ project: project._id }).sort({ createdAt: -1 });
        if (!latestAudit) return res.status(200).json({ status: "success", onPage: null, message: "Run an audit first." });

        return res.status(200).json({ status: "success", onPage: latestAudit.onPage, issues: latestAudit.issues.filter((i) => i.category === "onPage") });
    } catch (error) {
        return res.status(500).json({ message: `Failed to load page optimizer data: ${error.message}`, success: false });
    }
};