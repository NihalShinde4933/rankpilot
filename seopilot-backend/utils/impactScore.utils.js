const SEVERITY_WEIGHT = { critical: 100, warning: 60, notice: 30 };
const EFFORT_INVERSE = { content: 100, structural: 55, code: 40 };

/**
 * @computeImpactScore
 * Single source of truth for recommendation priority. Every pipeline
 * (technical audit, keyword opportunities, backlink alerts, AI visibility,
 * competitor analysis) MUST call this instead of inventing its own scoring.
 *
 * @param {object} rec  { severity, trafficPotential (0-100), effort }
 * @returns {number} 0-100 impact score
 */
export const computeImpactScore = ({ severity = "notice", trafficPotential = 30, effort = "content" }) => {
    const severityWeight = SEVERITY_WEIGHT[severity] ?? 30;
    const effortInverse = EFFORT_INVERSE[effort] ?? 60;
    const clamped = Math.max(0, Math.min(100, trafficPotential));
    const score = severityWeight * 0.4 + clamped * 0.35 + effortInverse * 0.25;
    return Math.round(score);
};