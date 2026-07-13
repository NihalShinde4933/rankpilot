import Recommendation from "../models/Recommendation.model.js";
import { computeImpactScore } from "../utils/impactScore.utils.js";

const EFFORT_BY_CATEGORY = {
    onPage: "content",
    content: "content",
    technical: "structural",
    performance: "structural",
    aiVisibility: "content",
};

/**
 * @generateRecommendationsFromIssues
 * Converts an audit's `issues[]` into Recommendation documents (upsert by
 * dedupeKey so reruns update rather than duplicate). Call this at the end of
 * runAudit, right after the Audit document is created.
 */
export const generateRecommendationsFromIssues = async (project, audit, country = "us", language = "en") => {
    for (const issue of audit.issues) {
        const effort = EFFORT_BY_CATEGORY[issue.category] || "content";
        const impactScore = computeImpactScore({
            severity: issue.severity,
            trafficPotential: issue.impact ?? 30, // reuse existing 0-100 impact field as proxy
            effort,
        });

        const dedupeKey = `issue:${issue.id}:${project._id}:${country}:${language}`;

        await Recommendation.findOneAndUpdate(
            { dedupeKey },
            {
                project: project._id,
                owner: project.owner,
                category: issue.category,
                title: issue.title,
                reason: issue.description,
                severity: issue.severity,
                trafficPotential: issue.impact ?? 30,
                effort,
                impactScore,
                country,
                language,
                sourceAuditId: audit._id,
                dedupeKey,
                // Don't reset status if user already approved/dismissed this issue before.
                $setOnInsert: { status: "open" },
            },
            { upsert: true, new: true }
        );
    }
};