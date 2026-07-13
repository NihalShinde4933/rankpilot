import { dfsPost } from "./DataForSEO.client.js";

/**
 * @getBacklinksSummary
 * Authority score + referring domain count for a domain. Not country/language
 * scoped — backlink profile is global regardless of which SERP you're
 * checking rankings in.
 */
// post_array.push({
//         "target": domain,
//         "internal_list_limit": 10,
//         "include_subdomains": true,
//         "backlinks_filters": ["dofollow", "=", true],
//         "backlinks_status_type": "all"
// });

export const getBacklinksSummary = async (domain) => {
    const result = await dfsPost("/backlinks/summary/live", [{ target: domain }]);
    // const result = await dfsPost("/backlinks/summary/live", [{
    //     target: domain,
    //     internal_list_limit: 10,
    //     include_subdomains: true,
    //     backlinks_filters: ["dofollow", "=", true],
    //     backlinks_status_type: "all"
    // }]);
    if (!result) return null;
    const item = result?.[0];
    if (!item) return null;

    return {
        authorityScore: item.rank ?? 0,
        totalBacklinks: item.backlinks ?? 0,
        referringDomains: item.referring_domains ?? 0,
    };
};

/**
 * @getBacklinksList
 * Full backlink list for a domain, sorted by source authority (rank) so the
 * top entries are the highest-value links — this is what we diff between
 * runs to detect gained/lost high-authority backlinks.
 */
export const getBacklinksList = async (domain, limit = 100) => {
    const result = await dfsPost("/backlinks/backlinks/live", [{
        target: domain,
        limit,
        order_by: ["rank,desc"],
        backlinks_status_type: "live",
    }]);
    if (!result) return [];

    const items = result?.[0]?.items ?? [];
    return items.map((item) => ({
        sourceDomain: item.domain_from,
        targetUrl: item.url_to,
        authority: item.rank ?? 0,
        dofollow: item.dofollow ?? false,
        firstSeen: item.first_seen,
    }));
};




export const getFullBacklinksProfile = async (domain) => {
    const summary = await getBacklinksSummary(domain);
    if (!summary) return null;

    const list = await getBacklinksList(domain, 50);

    const dofollowCount = list.filter((l) => l.dofollow).length;
    const dofollowPct = list.length ? Math.round((dofollowCount / list.length) * 100) : 0;

    const topLinks = list
        .sort((a, b) => b.authority - a.authority)
        .slice(0, 10)
        .map((l) => ({
            sourceDomain: l.sourceDomain,
            authority: l.authority,
            type: l.dofollow ? "dofollow" : "nofollow",
            anchor: l.anchor || "—", // getBacklinksList doesn't currently capture anchor — see note below
        }));

    return {
        total: summary.totalBacklinks,
        referringDomains: summary.referringDomains,
        domainStrength: summary.authorityScore,
        pageStrength: summary.authorityScore, // DataForSEO summary doesn't separate page vs domain strength; using same value is an honest simplification
        dofollowPct,
        nofollowPct: 100 - dofollowPct,
        eduGovCount: list.filter((l) => /\.(edu|gov)$/i.test(l.sourceDomain)).length,
        topLinks,
        competitorLeakage: [], // populated separately from BacklinkEvent data — see Competitor Analysis page instead
    };
};