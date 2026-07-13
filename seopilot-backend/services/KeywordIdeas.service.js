import { dfsPost } from "./DataForSEO.client.js";
import { resolveLocationCode } from "./Geo.service.js";

/**
 * @getKeywordIdeas
 * Trending/related keyword ideas for a seed term or domain, scoped to
 * country+language. Powers the Content Ideas subtab's topic suggestions.
 */
export const getKeywordIdeas = async (seedKeywords, countryIso, languageCode, limit = 30) => {
    const locationCode = await resolveLocationCode(countryIso);

    const result = await dfsPost("/dataforseo_labs/google/keyword_ideas/live", [{
        keywords: seedKeywords.slice(0, 5),
        location_code: locationCode,
        language_code: languageCode,
        limit,
        order_by: ["keyword_info.search_volume,desc"],
    }]);

    const items = result?.[0]?.items ?? [];
    return items.map((item) => ({
        keyword: item.keyword,
        volume: item.keyword_info?.search_volume ?? 0,
        difficulty: item.keyword_properties?.keyword_difficulty ?? 0,
        cpc: item.keyword_info?.cpc ?? 0,
        intent: item.search_intent_info?.main_intent ?? "informational",
    }));
};

/**
 * @getSearchIntent
 * Bulk intent classification for a list of keywords (transactional/
 * informational/navigational/commercial) — used to tag content briefs.
 */
export const getSearchIntent = async (keywords, languageCode = "en") => {
    const result = await dfsPost("/dataforseo_labs/google/search_intent/live", [{
        keywords: keywords.slice(0, 20),
        language_code: languageCode,
    }]);
    const items = result?.[0]?.items ?? [];
    return items.map((item) => ({
        keyword: item.keyword,
        intent: item.keyword_intent?.label ?? "informational",
    }));
};