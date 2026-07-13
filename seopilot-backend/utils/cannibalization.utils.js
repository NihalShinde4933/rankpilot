/**
 * @detectCannibalization
 * Groups ranked keywords by term; flags any keyword where 2+ distinct URLs
 * from the same domain are ranking, indicating internal competition.
 */
export const detectCannibalization = (keywords) => {
    const byTerm = new Map();
    for (const kw of keywords) {
        if (!kw.url) continue;
        if (!byTerm.has(kw.term)) byTerm.set(kw.term, []);
        byTerm.get(kw.term).push(kw.url);
    }
    const issues = [];
    for (const [term, urls] of byTerm.entries()) {
        const uniqueUrls = [...new Set(urls)];
        if (uniqueUrls.length > 1) {
            issues.push({ term, urls: uniqueUrls, count: uniqueUrls.length });
        }
    }
    return issues;
};