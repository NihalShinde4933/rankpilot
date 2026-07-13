import { dfsPost } from "./DataForSEO.client.js";
import { resolveLocationCode } from "./Geo.service.js";

/**
 * @getDomainRankOverview
 * Pulls the core "Domain Overview" numbers — organic traffic estimate,
 * organic keyword count, paid keyword count — scoped to a country+language.
 * This is the direct Semrush "Domain Overview" replacement.
 *
 * @param {string} domain      bare domain, e.g. "seopilot.ai"
 * @param {string} countryIso  e.g. "US"
 * @param {string} languageCode e.g. "en"
 * @returns normalized object or null on failure
 */
export const getDomainRankOverview = async (domain, countryIso, languageCode) => {
    const locationCode = await resolveLocationCode(countryIso);

    const result = await dfsPost("/dataforseo_labs/google/domain_rank_overview/live", [{
        target: domain,
        location_code: locationCode,
        language_code: languageCode,
    }]);

    const item = result?.[0]?.items?.[0];
    if (!item) return null;

    const organic = item.metrics?.organic;
    const paid = item.metrics?.paid;

    return {
        organicTraffic: organic?.etv ?? 0,        // estimated traffic value
        organicKeywords: organic?.count ?? 0,
        paidKeywords: paid?.count ?? 0,
        rank: item.metrics?.rank ?? null,
    };
};