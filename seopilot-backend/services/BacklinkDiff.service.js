import BacklinkEvent from "../models/BacklinkEvent.models.js";

const AUTHORITY_THRESHOLD = 40; // only alert on losses/gains from meaningfully authoritative sources

/**
 * @diffBacklinks
 * Compares a fresh backlink list against the last stored snapshot for a
 * subject (own project or a competitor), writes BacklinkEvent records for
 * new gains/losses among high-authority sources. Deduplicated via dedupeKey
 * so reruns don't spam repeat alerts for the same event.
 *
 * @param {object} project
 * @param {'own'|'competitor'} subjectType
 * @param {string|null} competitorDomain  required when subjectType === 'competitor'
 * @param {string} targetDomain  the domain whose backlinks we're checking
 * @param {string[]} previousSourceDomains  source domains seen in the last run
 * @returns {string[]} the current run's source domains, to store for next time
 */
export const diffBacklinks = async (project, subjectType, competitorDomain, targetDomain, previousSourceDomains = []) => {
    const current = await getBacklinksList(targetDomain, 100);
    if (current.length === 0) return previousSourceDomains; // fetch failed — don't wipe history

    const currentSet = new Set(current.map((c) => c.sourceDomain));
    const previousSet = new Set(previousSourceDomains);

    const gained = current.filter((c) => !previousSet.has(c.sourceDomain) && c.authority >= AUTHORITY_THRESHOLD);
    const lost = previousSourceDomains
        .filter((d) => !currentSet.has(d))
        .map((d) => current.find((c) => c.sourceDomain === d) ?? { sourceDomain: d, authority: AUTHORITY_THRESHOLD }); // best-effort authority if we don't have it anymore

    const events = [
        ...gained.map((g) => ({ type: "gained", sourceDomain: g.sourceDomain, sourceAuthority: g.authority })),
        ...lost.filter((l) => l.authority >= AUTHORITY_THRESHOLD).map((l) => ({ type: "lost", sourceDomain: l.sourceDomain, sourceAuthority: l.authority })),
    ];

    for (const e of events) {
        const dedupeKey = `${e.type}:${subjectType}:${competitorDomain || "own"}:${e.sourceDomain}:${project._id}`;
        await BacklinkEvent.findOneAndUpdate(
            { dedupeKey },
            {
                project: project._id,
                owner: project.owner,
                subjectType,
                competitorDomain: subjectType === "competitor" ? competitorDomain : undefined,
                type: e.type,
                sourceDomain: e.sourceDomain,
                sourceAuthority: e.sourceAuthority,
                detectedAt: new Date(),
                dedupeKey,
            },
            { upsert: true, new: true, setDefaultsOnInsert: true }
        );
    }

    return current.map((c) => c.sourceDomain); // becomes "previous" for next run
};