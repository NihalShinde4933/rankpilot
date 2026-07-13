import { dfsPost } from "./DataForSEO.client.js";
import { resolveLocationCode } from "./Geo.service.js";

/**
 * @findGoogleBusinessProfile
 * Searches Google Business listings by name + location to find a match.
 * Returns null if no confident match is found — caller falls back to
 * simulated data rather than showing a wrong business's info.
 */
export const findGoogleBusinessProfile = async (businessName, countryIso, languageCode) => {
    const locationCode = await resolveLocationCode(countryIso);

    const result = await dfsPost("/business_data/business_listings/search/live", [{
        categories: [],
        keyword: businessName,
        location_code: locationCode,
        language_code: languageCode,
        limit: 5,
    }]);

    const items = result?.[0]?.items ?? [];
    if (items.length === 0) return null;

    // Take the first result as the best match — DataForSEO orders by relevance.
    const match = items[0];
    return {
        placeId: match.place_id,
        title: match.title,
        category: match.category,
        rating: match.rating?.value ?? null,
        reviewCount: match.rating?.votes_count ?? 0,
        address: match.address,
        phone: match.phone,
        hasWebsite: !!match.url,
        isVerified: match.is_claimed ?? false,
    };
};

/**
 * @getGoogleReviews
 * Recent reviews for a matched place — used for the Reviews subtab and
 * sentiment breakdown.
 */
export const getGoogleReviews = async (placeId, limit = 20) => {
    const result = await dfsPost("/business_data/google/reviews/live", [{
        place_id: placeId,
        depth: limit,
    }]);

    const items = result?.[0]?.items ?? [];
    return items.map((r) => ({
        author: r.profile_name,
        rating: r.rating?.value ?? 0,
        text: r.review_text ?? "",
        publishedAt: r.timestamp,
    }));
};