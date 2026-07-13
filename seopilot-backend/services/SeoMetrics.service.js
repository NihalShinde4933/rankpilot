/**
 * @SeoMetricsService
 * Deterministic, domain-seeded simulation of the SEO metrics that require paid
 * APIs / Google OAuth we don't have yet (rankings, traffic, competitors,
 * content signals). Values are stable per domain and drift smoothly over time,
 * so repeated audits produce believable time-series rather than random jumps.
 *
 * THIS IS THE ONE FILE TO REPLACE when wiring real providers (DataForSEO, GSC,
 * analytics). Every consumer only depends on the returned shape + source tag.
 */

const KNOWN_ENGINES = ['ChatGPT', 'Claude', 'Perplexity', 'Gemini', 'Copilot'];

/** FNV-1a hash → 32-bit unsigned int. Stable seed from any string. */
const hashSeed = (str) => {
    let h = 0x811c9dc5;
    for (let i = 0; i < str.length; i++) {
        h ^= str.charCodeAt(i);
        h = Math.imul(h, 0x01000193);
    }
    return h >>> 0;
};

/** Mulberry32 PRNG — deterministic sequence from a seed. */
const makeRng = (seed) => {
    let a = seed >>> 0;
    return () => {
        a |= 0; a = (a + 0x6d2b79f5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
};

const domainOf = (url) => {
    try { return new URL(url).hostname.replace(/^www\./, ''); }
    catch { return String(url || 'unknown').replace(/^https?:\/\//, '').split('/')[0]; }
};

const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
const round = (n) => Math.round(n);

/**
 * A slow time drift in [-1, 1] that changes each ~day, seeded per domain so a
 * site's trend line is its own. `epochDay` keeps successive audits coherent.
 */
const drift = (seed, epochDay) => {
    const r = makeRng(seed ^ (epochDay * 2654435761));
    return (r() - 0.5) * 2;
};

/**
 * @buildSimulatedMetrics
 * @param {object} project  { name, liveUrl, keywords }
 * @returns full simulated section set consumed by Audit.service.
 */
export const buildSimulatedMetrics = (project) => {
    const domain = domainOf(project.liveUrl);
    const seed = hashSeed(domain);
    const rng = makeRng(seed);
    // Stable "day" bucket so within a day the drift is constant.
    const epochDay = Math.floor(Date.now() / 86_400_000);
    const d = drift(seed, epochDay);

    // Base authority for the domain (0-100), stable per domain.
    const authority = round(35 + rng() * 55);

    /* ---------------------------------- keywords --------------------------- */
    const seedKeywords = (project.keywords && project.keywords.length)
        ? project.keywords
        : ['seo tools', 'rank tracker', 'site audit', 'keyword research', 'backlinks'];

    const INTENTS = ['transactional', 'informational', 'navigational', 'commercial'];
    const keywords = seedKeywords.slice(0, 10).map((term, i) => {
        const kr = makeRng(hashSeed(domain + '|' + term));
        const basePos = clamp(round(3 + kr() * 40 - authority * 0.15), 1, 100);
        const position = clamp(round(basePos + d * 4), 1, 100);
        // Cheap heuristic intent, nudged by keyword wording.
        const t = String(term).toLowerCase();
        let intent = INTENTS[Math.floor(kr() * INTENTS.length)];
        if (/buy|price|pricing|cheap|deal|order|discount/.test(t)) intent = 'transactional';
        else if (/best|top|review|vs|compare|alternative/.test(t)) intent = 'commercial';
        else if (/how|what|why|guide|tutorial|learn/.test(t)) intent = 'informational';
        return {
            term,
            position,
            previousPosition: clamp(round(position - d * 3), 1, 100),
            volume: round(200 + kr() * 12000),
            difficulty: round(20 + kr() * 70),
            url: `${project.liveUrl?.replace(/\/$/, '') || ''}/${term.replace(/\s+/g, '-').toLowerCase()}`,
            intent,
            aiTerm: kr() < 0.4,
        };
    });

    const avgPosition = +(keywords.reduce((s, k) => s + k.position, 0) / keywords.length).toFixed(1);

    /* ---------------------------------- traffic ---------------------------- */
    const baseVisits = round((authority * 220) * (1 + d * 0.12) + rng() * 1500);
    const impressions = round(baseVisits * (7 + rng() * 6));
    const clicks = round(baseVisits * (0.55 + rng() * 0.3));
    const ctr = +clamp((clicks / impressions) * 100, 0.4, 12).toFixed(2);

    const organic = round(45 + rng() * 30);
    const direct = round(15 + rng() * 15);
    const referral = round(8 + rng() * 12);
    const social = round(5 + rng() * 12);
    const paid = clamp(100 - organic - direct - referral - social, 0, 100);

    const mobile = round(50 + rng() * 25);
    const desktop = round((100 - mobile) * (0.7 + rng() * 0.25));
    const tablet = clamp(100 - mobile - desktop, 0, 100);

    /* --------------------------------- content ----------------------------- */
    const indexedPages = round(20 + rng() * 480);
    const thinPages = round(indexedPages * (0.03 + rng() * 0.12));
    const contentScore = clamp(round(55 + rng() * 35 + d * 5), 0, 100);

    const topPages = Array.from({ length: 5 }, (_, i) => {
        const pr = makeRng(seed + i * 97);
        const slug = ['', 'blog', 'pricing', 'features', 'about'][i] || `page-${i}`;
        return {
            url: `${project.liveUrl?.replace(/\/$/, '') || ''}/${slug}`,
            title: slug ? slug[0].toUpperCase() + slug.slice(1) : 'Homepage',
            traffic: round(baseVisits * (0.3 - i * 0.05) * (0.6 + pr())),
            score: clamp(round(60 + pr() * 35), 0, 100),
        };
    });

    /* -------------------------------- competitors -------------------------- */
    const competitorPool = ['ahrefs.com', 'semrush.com', 'moz.com', 'ubersuggest.com', 'similarweb.com', 'serpstat.com'];
    const competitors = competitorPool
        .filter((c) => c !== domain)
        .slice(0, 4)
        .map((c) => {
            const cr = makeRng(hashSeed(domain + '>' + c));
            return {
                domain: c,
                overlapPct: round(15 + cr() * 60),
                authority: round(50 + cr() * 45),
                commonKeywords: round(20 + cr() * 400),
                estimatedTraffic: round(baseVisits * (0.8 + cr() * 3)),
            };
        });

    /* ------------------------------- ai visibility ------------------------- */
    const engines = KNOWN_ENGINES.map((name) => {
        const er = makeRng(hashSeed(domain + '#' + name));
        const mentioned = er() < authority / 130;
        return {
            name,
            mentioned,
            sentiment: mentioned ? (er() < 0.75 ? 'positive' : 'neutral') : 'absent',
            rank: mentioned ? round(1 + er() * 5) : 0,
        };
    });
    const mentionedCount = engines.filter((e) => e.mentioned).length;
    const aiSharePct = round((mentionedCount / engines.length) * 100);
    const aiScore = clamp(round(aiSharePct * 0.8 + authority * 0.2), 0, 100);

    const backlinks = buildBacklinks(domain, seed, authority, competitors);
    const localSocial = buildLocalSocial(project, seed, authority);

    return {
        authority,
        keywords,
        backlinks,
        localSocial,
        traffic: {
            visits: baseVisits,
            impressions,
            clicks,
            ctr,
            avgPosition,
            sources: { organic, direct, referral, social, paid },
            devices: { desktop, mobile, tablet },
        },
        content: {
            score: contentScore,
            readability: clamp(round(50 + rng() * 45), 0, 100),
            wordCountAvg: round(600 + rng() * 1400),
            indexedPages,
            thinPages,
            topPages,
        },
        competitors,
        aiVisibility: {
            score: aiScore,
            sharePct: aiSharePct,
            engines,
            mentions: engines.filter((e) => e.mentioned).map((e) => ({
                prompt: `Best tools for "${seedKeywords[0]}"`,
                summary: `${project.name} referenced by ${e.name} (rank #${e.rank}).`,
            })),
        },
    };
};

/**
 * @buildBacklinks
 * Seeded off-page authority profile + a competitor link-leakage matrix (broken
 * competitor links that represent outreach opportunities). Simulated.
 */
const buildBacklinks = (domain, seed, authority, competitors) => {
    const r = makeRng(seed ^ 0xba0);
    const referringDomains = round(30 + r() * (authority * 12));
    const total = round(referringDomains * (2 + r() * 8));
    const dofollowPct = round(55 + r() * 35);

    const anchors = ['brand name', 'click here', 'read more', 'seo tool', 'best platform', 'learn more', 'homepage'];
    const linkPool = ['techcrunch.com', 'forbes.com', 'medium.com', 'reddit.com', 'producthunt.com', 'github.com', 'stanford.edu', 'gov.uk', 'nytimes.com', 'dev.to'];
    const topLinks = linkPool.slice(0, 7).map((sourceDomain, i) => {
        const lr = makeRng(hashSeed(domain + '<' + sourceDomain));
        return {
            sourceDomain,
            authority: round(45 + lr() * 50),
            type: lr() < dofollowPct / 100 ? 'dofollow' : 'nofollow',
            anchor: anchors[Math.floor(lr() * anchors.length)],
        };
    });

    const competitorLeakage = (competitors || []).slice(0, 4).map((c, i) => {
        const cr = makeRng(hashSeed(domain + 'leak' + c.domain));
        const linkingDomain = linkPool[(i + 2) % linkPool.length];
        return {
            competitor: c.domain,
            brokenUrl: `https://${c.domain}/${['blog', 'resources', 'guide', 'tools'][i % 4]}/${Math.floor(cr() * 900 + 100)}`,
            linkingDomain,
            contactUrl: `https://${linkingDomain}/contact`,
            authority: round(50 + cr() * 45),
        };
    });

    return {
        total,
        referringDomains,
        domainStrength: round(authority),
        pageStrength: round(clamp(authority - 5 + r() * 15, 0, 100)),
        dofollowPct,
        nofollowPct: 100 - dofollowPct,
        eduGovCount: round(r() * 8),
        topLinks,
        competitorLeakage,
    };
};

/**
 * @buildLocalSocial
 * Seeded Google Business Profile completeness, review metrics, local schema
 * presence, and social profiles. Outreach scripts are placeholders here and
 * may be overridden by LLM-authored ones. Simulated.
 */
const buildLocalSocial = (project, seed, authority) => {
    const r = makeRng(seed ^ 0x50c1a1);
    const networks = ['Twitter/X', 'LinkedIn', 'Instagram', 'Facebook'];
    const profiles = networks.map((network) => {
        const nr = makeRng(hashSeed((project.name || '') + network));
        const connected = nr() < 0.7;
        return {
            network,
            followers: connected ? round(200 + nr() * 40000) : 0,
            connected,
        };
    });

    const outreachScripts = [
        { network: 'LinkedIn', script: `Sharing how ${project.name} helps teams ship faster — would love your take. [link]` },
        { network: 'Twitter/X', script: `Just published a deep-dive from ${project.name}. If you care about growth, this is worth 2 min. 🚀 [link]` },
    ];

    return {
        gbpCompleteness: round(40 + r() * 55),
        reviewCount: round(r() * 350),
        avgRating: +(3.5 + r() * 1.5).toFixed(1),
        hasLocalSchema: r() < 0.5,
        profiles,
        outreachScripts,
    };
};
