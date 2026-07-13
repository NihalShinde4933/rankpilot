// import Recommendation from '../models/Recommendation.model.js'; // note: match your actual filename exactly (models.js plural, confirm this)

// export const approveRecommendation = async (req, res) => {
//     try {
//         const { id } = req.params;
//         const recommendation = await Recommendation.findById(id);
//         if (!recommendation) {
//             return res.status(404).json({ message: 'Recommendation not found', success: false });
//         }
//         const updated = await Recommendation.findByIdAndUpdate(id, { status: 'approved' }, { new: true });
//         return res.status(200).json({ message: 'Recommendation approved', success: true, recommendation: updated });
//     } catch (error) {
//         console.error('Error approving recommendation:', error);
//         return res.status(500).json({ message: 'Internal server error', success: false });
//     }
// };

import Project from "../models/Project.models.js";
import { runCodeFixPipeline } from "../services/CodeChangePipeline.service.js";

export const dismissRecommendation = async (req, res) => {
    try {
        const { id } = req.params;
        const recommendation = await Recommendation.findById(id);
        if (!recommendation) {
            return res.status(404).json({ message: 'Recommendation not found', success: false });
        }
        const updated = await Recommendation.findByIdAndUpdate(id, { status: 'dismissed' }, { new: true });
        return res.status(200).json({ message: 'Recommendation dismissed', success: true, recommendation: updated });
    } catch (error) {
        console.error('Error dismissing recommendation:', error);
        return res.status(500).json({ message: 'Internal server error', success: false });
    }
};


export const approveRecommendation = async (req, res) => {
    try {
        const { id } = req.params;
        const recommendation = await Recommendation.findById(id);
        if (!recommendation) return res.status(404).json({ message: "Recommendation not found", success: false });

        let pipelineResult = null;
        if (recommendation.effort === "structural" || recommendation.effort === "code") {
            const project = await Project.findById(recommendation.project);
            // NOTE: needs the affected page's liveUrl and a reconstructed `issue` shape —
            // simplest is to store `pageUrl` on Recommendation when it's generated (small addition
            // to RecommendationGenerator.service.js: include issue.pageUrl if you track per-page issues,
            // or fall back to project.liveUrl for project-level issues).
            pipelineResult = await runCodeFixPipeline(project, project.liveUrl, {
                id: recommendation.dedupeKey,
                title: recommendation.title,
                description: recommendation.reason,
                howToFix: recommendation.reason,
            });
        }

        const updated = await Recommendation.findByIdAndUpdate(
            id,
            {
                status: "approved",
                ...(pipelineResult ? { codeChange: {
                    filePath: pipelineResult.filePath,
                    diff: pipelineResult.suggestedContent || pipelineResult.prUrl,
                    applied: pipelineResult.mode === "pr",
                } } : {}),
            },
            { new: true }
        );

        return res.status(200).json({ message: "Recommendation approved", success: true, recommendation: updated, pipelineResult });
    } catch (error) {
        console.error("Error approving recommendation:", error);
        return res.status(500).json({ message: "Internal server error", success: false });
    }
};


/** @ListRecommendationsController — GET /projects/:id/recommendations?effort=code,structural&status= */
export const ListRecommendationsController = async (req, res) => {
    try {
        const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        const filter = { project: project._id };

        if (req.query.effort) {
            filter.effort = { $in: req.query.effort.split(",").map((e) => e.trim()) };
        }
        if (req.query.status) {
            filter.status = { $in: req.query.status.split(",").map((s) => s.trim()) };
        }

        const recommendations = await Recommendation.find(filter)
            .sort({ impactScore: -1 })
            .limit(100)
            .lean();

        return res.status(200).json({ status: "success", recommendations });
    } catch (error) {
        return res.status(500).json({ message: `Failed to load recommendations: ${error.message}`, success: false });
    }
};