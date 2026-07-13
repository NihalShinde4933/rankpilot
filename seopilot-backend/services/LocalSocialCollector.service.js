import { findGoogleBusinessProfile, getGoogleReviews } from "./BusinessData.service.js";

/**
 * @collectLocalSocialData
 * Attempts a real GBP match; on success, overlays real completeness/review
 * data onto the simulated social-profile scaffold (social platforms aren't
 * covered by DataForSEO Business Data, so those stay simulated/LLM-scripted
 * regardless). Returns { data, source } so the caller can tag provenance.
 */
export const collectLocalSocialData = async (project, simulatedLocalSocial, countryIso = "US", languageCode = "en") => {
    const profile = await findGoogleBusinessProfile(project.name, countryIso, languageCode);

    if (!profile) {
        return { data: simulatedLocalSocial, source: "simulated" };
    }

    let reviews = [];
    if (profile.placeId) {
        reviews = await getGoogleReviews(profile.placeId, 20);
    }

    const positive = reviews.filter((r) => r.rating >= 4).length;
    const neutral = reviews.filter((r) => r.rating === 3).length;
    const negative = reviews.filter((r) => r.rating <= 2).length;

    // Completeness is a heuristic: title, category, address, phone, website, verified — 6 checks.
    const completenessChecks = [profile.title, profile.category, profile.address, profile.phone, profile.hasWebsite, profile.isVerified];
    const gbpCompleteness = Math.round((completenessChecks.filter(Boolean).length / completenessChecks.length) * 100);

    return {
        data: {
            gbpCompleteness,
            reviewCount: profile.reviewCount,
            avgRating: profile.rating ?? 0,
            hasLocalSchema: simulatedLocalSocial.hasLocalSchema, // schema presence still comes from on-page crawl, unrelated to GBP
            profiles: simulatedLocalSocial.profiles, // social network follower counts stay simulated — no DataForSEO source for this
            outreachScripts: simulatedLocalSocial.outreachScripts,
            reviewSentiment: { positive, neutral, negative },
            recentReviews: reviews.slice(0, 10),
        },
        source: "dataforseo",
    };
};