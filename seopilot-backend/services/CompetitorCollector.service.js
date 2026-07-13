import CompetitorSnapshot from "../models/CompetitorSnapshot.model.js";
import { getDomainRankOverview } from "./DataForSEOLabs.service.js";
import { getBacklinksSummary } from "./Backlinks.service.js";
import { diffBacklinks } from "./BacklinkDiff.service.js";


/**
 * @CollectCompetitorSnapshot
 * Collects a snapshot of a competitor's backlink and organic metrics, storing it in the database.
 */

export const collectCompetitorSnapshot = async (project, competitorDomain, countryIso = "US", languageCode = "en") => {
    const [rankOverview, backlinksSummary] = await Promise.all([
        getDomainRankOverview(competitorDomain, countryIso, languageCode),
        getBacklinksSummary(competitorDomain),
    ]);

    // Find last snapshot for this competitor to get previous backlink state.
    const lastSnapshot = await CompetitorSnapshot.findOne({ project: project._id, competitorDomain }).sort({ date: -1 });
    const previousDomains = lastSnapshot?.lastBacklinkSourceDomains ?? [];

    const currentDomains = await diffBacklinks(project, "competitor", competitorDomain, competitorDomain, previousDomains);

    const snapshot = await CompetitorSnapshot.create({
        project: project._id,
        competitorDomain,
        country: countryIso.toLowerCase(),
        language: languageCode.toLowerCase(),
        authorityScore: backlinksSummary?.authorityScore ?? 0,
        referringDomains: backlinksSummary?.referringDomains ?? 0,
        organicTraffic: rankOverview?.organicTraffic ?? 0,
        organicKeywords: rankOverview?.organicKeywords ?? 0,
        lastBacklinkSourceDomains: currentDomains,
    });

    return snapshot;
};

/**
 * @collectAllCompetitorSnapshots
 * Loops every tracked competitor on a project. Call this from runAudit or
 * the scheduled sweep, right after collectOverallInsights.
 */
export const collectAllCompetitorSnapshots = async (project, countryIso = "US", languageCode = "en") => {
    if (!project.competitors?.length) return [];
    const results = [];
    for (const c of project.competitors) {
        try {
            const snap = await collectCompetitorSnapshot(project, c.domain, countryIso, languageCode);
            results.push(snap);
        } catch (err) {
            console.warn(`[CompetitorCollector] failed for ${c.domain}: ${err.message}`);
        }
    }
    return results;
};