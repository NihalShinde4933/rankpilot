import KeywordSnapshot from "../models/KeywordSnapshot.model.js";
import { getRankedKeywords } from "./RankedKeywords.service.js";

const domainOf = (url) => {
    try { return new URL(url).hostname.replace(/^www\./, ""); }
    catch { return String(url || "").replace(/^https?:\/\//, "").split("/")[0]; }
};

/**
 * @collectKeywordSnapshots
 * Pulls current rankings and stores one KeywordSnapshot per keyword. Called
 * from runAudit alongside the other collectors. Returns the ranked list so
 * the Audit document's embedded `keywords` field can also be updated with
 * real data instead of simulated.
 */
export const collectKeywordSnapshots = async (project, countryIso = "US", languageCode = "en") => {
    const domain = domainOf(project.liveUrl);
    const ranked = await getRankedKeywords(domain, countryIso, languageCode, 100);

    if (ranked.length === 0) return []; // DataForSEO call failed/no data — caller falls back to simulated

    const country = countryIso.toLowerCase();
    const language = languageCode.toLowerCase();

    for (const kw of ranked) {
        if (!kw.term) continue;
        await KeywordSnapshot.create({
            project: project._id,
            keyword: kw.term,
            country,
            language,
            position: kw.position,
            previousPosition: kw.previousPosition,
            volume: kw.volume,
            difficulty: kw.difficulty,
            intent: kw.intent,
        });
    }

    return ranked;
};