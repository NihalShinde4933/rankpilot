import { dfsPost } from "./DataForSEO.client.js";
import { resolveLocationCode } from "./Geo.service.js";

/**
 * @getRankedKeywords
 * Every keyword a domain currently ranks for in organic search, with
 * position, volume, difficulty, and URL — the direct replacement for
 * SeoMetrics.service.js's simulated `keywords` array.
 */
export const getRankedKeywords = async (domain, countryIso, languageCode, limit = 100) => {
    const locationCode = await resolveLocationCode(countryIso);

    const result = await dfsPost("/dataforseo_labs/google/ranked_keywords/live", [{
        target: domain,
        location_code: locationCode,
        language_code: languageCode,
        limit,
        order_by: ["keyword_data.keyword_info.search_volume,desc"],
    }]);

    const items = result?.[0]?.items ?? [];
    return items.map((item) => {
        const kd = item.keyword_data;
        const se = item.ranked_serp_element?.serp_item;
        return {
            term: kd?.keyword ?? "",
            position: se?.rank_absolute ?? 0,
            previousPosition: se?.previous_rank_absolute ?? se?.rank_absolute ?? 0,
            volume: kd?.keyword_info?.search_volume ?? 0,
            difficulty: kd?.keyword_properties?.keyword_difficulty ?? 0,
            url: se?.url ?? "",
            intent: kd?.search_intent_info?.main_intent ?? "informational",
            aiTerm: false, // AI-visibility term flag stays a heuristic for now — no DataForSEO equivalent yet
        };
    });
};