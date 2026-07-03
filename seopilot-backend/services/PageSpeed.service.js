/**
 * @PageSpeedService
 * Real technical/performance data from Google PageSpeed Insights (Lighthouse +
 * CrUX field data). Free, no OAuth. An API key (PAGESPEED_API_KEY) is optional
 * and only raises quota. Any failure resolves to `null` so the audit pipeline
 * can fall back to simulated technical data and still complete.
 */

const PSI_ENDPOINT = 'https://www.googleapis.com/pagespeedonline/v5/runPagespeed';
const TIMEOUT_MS = 25_000;

const rate = (value, goodMax, poorMin) => {
    if (value == null) return 'unknown';
    if (value <= goodMax) return 'good';
    if (value >= poorMin) return 'poor';
    return 'needs-improvement';
};

const pct = (score) => (typeof score === 'number' ? Math.round(score * 100) : 0);

/**
 * @getPageSpeed
 * @param {string} url      Fully-qualified URL to test.
 * @param {'mobile'|'desktop'} strategy
 * @returns normalized object or null on failure.
 */
export const getPageSpeed = async (url, strategy = 'mobile') => {
    if (!url) return null;

    const params = new URLSearchParams({ url, strategy });
    for (const cat of ['performance', 'seo', 'accessibility', 'best-practices']) {
        params.append('category', cat);
    }
    if (process.env.PAGESPEED_API_KEY) params.append('key', process.env.PAGESPEED_API_KEY);

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), TIMEOUT_MS);

    try {
        const res = await fetch(`${PSI_ENDPOINT}?${params.toString()}`, { signal: controller.signal });
        if (!res.ok) {
            console.warn(`[PageSpeed] ${res.status} for ${url}`);
            return null;
        }
        const data = await res.json();

        const lh = data.lighthouseResult ?? {};
        const cats = lh.categories ?? {};
        const audits = lh.audits ?? {};

        // Prefer real-world CrUX field metrics; fall back to lab metrics.
        const loadingExp = data.loadingExperience?.metrics ?? {};
        const labLcp = audits['largest-contentful-paint']?.numericValue; // ms
        const labCls = audits['cumulative-layout-shift']?.numericValue;
        const labFcp = audits['first-contentful-paint']?.numericValue;   // ms
        const labTbt = audits['total-blocking-time']?.numericValue;      // ms (INP proxy in lab)
        const labTtfb = audits['server-response-time']?.numericValue;    // ms

        const fieldLcp = loadingExp['LARGEST_CONTENTFUL_PAINT_MS']?.percentile;   // ms
        const fieldCls = loadingExp['CUMULATIVE_LAYOUT_SHIFT_SCORE']?.percentile; // *100
        const fieldInp = loadingExp['INTERACTION_TO_NEXT_PAINT']?.percentile;     // ms
        const fieldFcp = loadingExp['FIRST_CONTENTFUL_PAINT_MS']?.percentile;     // ms
        const fieldTtfb = loadingExp['EXPERIMENTAL_TIME_TO_FIRST_BYTE']?.percentile; // ms

        const lcpMs = fieldLcp ?? labLcp ?? null;
        const clsRaw = fieldCls != null ? fieldCls / 100 : labCls ?? null;
        const inpMs = fieldInp ?? labTbt ?? null;
        const fcpMs = fieldFcp ?? labFcp ?? null;
        const ttfbMs = fieldTtfb ?? labTtfb ?? null;

        const coreWebVitals = {
            lcp: { value: lcpMs != null ? +(lcpMs / 1000).toFixed(2) : 0, rating: rate(lcpMs, 2500, 4000) },
            cls: { value: clsRaw != null ? +clsRaw.toFixed(3) : 0, rating: rate(clsRaw, 0.1, 0.25) },
            inp: { value: inpMs != null ? Math.round(inpMs) : 0, rating: rate(inpMs, 200, 500) },
            fcp: { value: fcpMs != null ? +(fcpMs / 1000).toFixed(2) : 0, rating: rate(fcpMs, 1800, 3000) },
            ttfb: { value: ttfbMs != null ? Math.round(ttfbMs) : 0, rating: rate(ttfbMs, 800, 1800) },
        };

        const lighthouse = {
            performance: pct(cats.performance?.score),
            seo: pct(cats.seo?.score),
            accessibility: pct(cats.accessibility?.score),
            bestPractices: pct(cats['best-practices']?.score),
        };

        // Surface failed Lighthouse audits as actionable issues.
        const issues = [];
        for (const [id, a] of Object.entries(audits)) {
            if (a?.score !== null && a?.score < 0.9 && a?.details?.type && a.title && a.scoreDisplayMode === 'metricSavings') {
                issues.push({
                    id: `psi_${id}`,
                    category: 'performance',
                    severity: a.score < 0.5 ? 'critical' : 'warning',
                    title: a.title,
                    description: (a.description || '').replace(/\[.*?\]\(.*?\)/g, '').slice(0, 300),
                    howToFix: a.displayValue ? `Current: ${a.displayValue}. Address this opportunity to improve load performance.` : 'Review and resolve this Lighthouse opportunity.',
                    impact: Math.round((1 - a.score) * 100),
                });
            }
        }

        return {
            coreWebVitals,
            lighthouse,
            issues: issues.slice(0, 12),
            fetchedUrl: data.id ?? url,
            strategy,
        };
    } catch (err) {
        console.warn(`[PageSpeed] failed for ${url}: ${err.message}`);
        return null;
    } finally {
        clearTimeout(timer);
    }
};
