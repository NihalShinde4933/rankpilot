import { getDomainRankOverview } from "./DataForSEOLabs.service.js";
import { getBacklinksSummary } from "./Backlinks.service.js";
import redis from "../config/redis.config.js";
import { hubKey } from "../utils/hubCacheKeys.utils.js";

export const domainOf = (url) => {
    try { return new URL(url).hostname.replace(/^www\./, ""); }
    catch { return String(url || "").replace(/^https?:\/\//, "").split("/")[0]; }
};

/**
 * @collectOverallInsights
 * Fetches authority/RD (global) + organic/paid keyword + traffic (scoped)
 * for one project+country+language combo, then caches to Redis. Call this
 * from runAudit() and from the scheduled sweep — never from the frontend.
 */
export const collectOverallInsights = async (project, countryIso = "US", languageCode = "en") => {
    const domain = domainOf(project.liveUrl);
    const [rankOverview, backlinksSummary] = await Promise.all([
        getDomainRankOverview(domain, countryIso, languageCode),
        getBacklinksSummary(domain),
    ]);

    const insights = {
        authorityScore: backlinksSummary?.authorityScore ?? null,
        referringDomains: backlinksSummary?.referringDomains ?? null,
        organicTraffic: rankOverview?.organicTraffic ?? null,
        organicKeywords: rankOverview?.organicKeywords ?? null,
        paidKeywords: rankOverview?.paidKeywords ?? null,
        fetchedAt: new Date().toISOString(),
    };

    const projectId = project._id.toString();
    const country = countryIso.toLowerCase();
    const language = languageCode.toLowerCase();
    await redis.set(hubKey(projectId, country, language, "overallInsights"), JSON.stringify(insights), { EX: 60 * 60 * 26 });

    return insights;
};