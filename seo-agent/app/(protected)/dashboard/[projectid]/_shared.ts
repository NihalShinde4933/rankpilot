/**
 * Shared re-exports for the [projectid] report pages. The underscore prefix
 * keeps Next.js from treating this as a route. Pages import data helpers +
 * types from here so their own import blocks stay short.
 */
export {
    getReport,
    runAudit,
    getHistory,
    getAudits,
    getVersions,
    rollbackVersion,
    getSettings,
    updateSettings,
    scoreColor,
    scoreLabel,
    RATING_COLOR,
    SEVERITY_COLOR,
} from '@/src/lib/seo';

export type {
    Audit,
    HistoryPoint,
    ProjectVersion,
    Keyword,
    KeywordIntent,
    Competitor,
    Issue,
    AiEngine,
    Scores,
    Rating,
    OnPage,
    Backlinks,
    LocalSocial,
    PathMapping,
    ProjectSettings,
} from '@/src/lib/seo';

import { formatMetric } from '@/src/lib/api';

/** Compact metric formatter that tolerates undefined (0 -> "0"). */
export const formatMetricSafe = (v?: number): string => formatMetric(v ?? 0);
