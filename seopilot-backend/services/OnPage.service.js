/**
 * @OnPageService
 * Fetches the live target URL's HTML server-side and extracts real on-page SEO
 * signals with lightweight regex parsing (no headless browser / no extra deps).
 * Also probes /sitemap.xml and /robots.txt for existence. Any failure resolves
 * to `null` so the audit pipeline falls back gracefully.
 */

const TIMEOUT_MS = 15_000;

const fetchText = async (url, method = 'GET') => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
        const res = await fetch(url, {
            method,
            redirect: 'follow',
            signal: controller.signal,
            headers: { 'User-Agent': 'RankPilotBot/1.0 (+https://rankpilot.ai)' },
        });
        return { ok: res.ok, status: res.status, text: method === 'GET' ? await res.text() : '' };
    } catch {
        return { ok: false, status: 0, text: '' };
    } finally {
        clearTimeout(timer);
    }
};

const countMatches = (html, regex) => (html.match(regex) || []).length;

const origin = (url) => {
    try { return new URL(url).origin; }
    catch { return null; }
};

/**
 * @getOnPage
 * @param {string} url       Live page URL.
 * @param {string[]} keywords Project keywords for on-page keyword-count analysis.
 * @returns normalized on-page object, or null on total failure.
 */
export const getOnPage = async (url, keywords = []) => {
    if (!url) return null;

    const page = await fetchText(url, 'GET');
    if (!page.ok || !page.text) return null;
    const html = page.text;

    // <title>
    const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const title = titleMatch ? titleMatch[1].replace(/\s+/g, ' ').trim() : '';

    // meta description
    const metaMatch =
        html.match(/<meta[^>]+name=["']description["'][^>]*content=["']([^"']*)["']/i) ||
        html.match(/<meta[^>]+content=["']([^"']*)["'][^>]*name=["']description["']/i);
    const metaDescription = metaMatch ? metaMatch[1].replace(/\s+/g, ' ').trim() : '';

    // canonical
    const canonMatch = html.match(/<link[^>]+rel=["']canonical["'][^>]*href=["']([^"']*)["']/i);
    const canonical = canonMatch ? canonMatch[1].trim() : '';

    // headings
    const headings = {
        h1: countMatches(html, /<h1[\s>]/gi),
        h2: countMatches(html, /<h2[\s>]/gi),
        h3: countMatches(html, /<h3[\s>]/gi),
        h4: countMatches(html, /<h4[\s>]/gi),
        h5: countMatches(html, /<h5[\s>]/gi),
        h6: countMatches(html, /<h6[\s>]/gi),
    };

    // images + missing alt
    const imgTags = html.match(/<img\b[^>]*>/gi) || [];
    const imageCount = imgTags.length;
    const imagesMissingAlt = imgTags.filter((t) => !/\balt\s*=/i.test(t)).length;

    // visible word count (strip scripts/styles/tags)
    const text = html
        .replace(/<script[\s\S]*?<\/script>/gi, ' ')
        .replace(/<style[\s\S]*?<\/style>/gi, ' ')
        .replace(/<[^>]+>/g, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    const wordCount = text ? text.split(' ').length : 0;
    const lowerText = text.toLowerCase();

    // per-keyword occurrence counts
    const keywordCounts = (keywords || []).slice(0, 10).map((term) => {
        const t = String(term).toLowerCase().trim();
        if (!t) return { term, count: 0 };
        let count = 0, idx = 0;
        while ((idx = lowerText.indexOf(t, idx)) !== -1) { count++; idx += t.length; }
        return { term, count };
    });

    // sitemap / robots existence
    const base = origin(url);
    let hasSitemap = false, hasRobots = false;
    if (base) {
        const [sm, rb] = await Promise.all([
            fetchText(`${base}/sitemap.xml`, 'GET'),
            fetchText(`${base}/robots.txt`, 'GET'),
        ]);
        hasSitemap = sm.ok;
        hasRobots = rb.ok;
    }

    return {
        title,
        titleLength: title.length,
        metaDescription,
        metaLength: metaDescription.length,
        canonical,
        headings,
        imageCount,
        imagesMissingAlt,
        wordCount,
        hasSitemap,
        hasRobots,
        keywordCounts,
    };
};
