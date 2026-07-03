import api from './api';
import type { Project } from './api';

/* -------------------------------------------------------------------------- */
/*                                   Types                                     */
/* -------------------------------------------------------------------------- */

export type DataSource = 'pagespeed' | 'simulated' | 'claude';
export type Rating = 'good' | 'needs-improvement' | 'poor' | 'unknown';
export type Severity = 'critical' | 'warning' | 'notice';

export interface WebVital {
    value: number;
    rating: Rating;
}

export interface Scores {
    technical: number;
    performance: number;
    content: number;
    onPage: number;
    traffic: number;
    aiVisibility: number;
}

export interface Keyword {
    term: string;
    position: number;
    previousPosition: number;
    volume: number;
    difficulty: number;
    url: string;
}

export interface Competitor {
    domain: string;
    overlapPct: number;
    authority: number;
    commonKeywords: number;
    estimatedTraffic: number;
}

export interface Issue {
    id: string;
    category: 'technical' | 'performance' | 'content' | 'onPage' | 'traffic' | 'aiVisibility';
    severity: Severity;
    title: string;
    description: string;
    howToFix: string;
    impact: number;
}

export interface AiEngine {
    name: string;
    mentioned: boolean;
    sentiment: 'positive' | 'neutral' | 'negative' | 'absent';
    rank: number;
}

export interface Audit {
    _id: string;
    project: string;
    trigger: 'manual' | 'scheduled' | 'initial';
    overallScore: number;
    scores: Scores;
    coreWebVitals: { lcp: WebVital; cls: WebVital; inp: WebVital; fcp: WebVital; ttfb: WebVital };
    lighthouse: { performance: number; seo: number; accessibility: number; bestPractices: number };
    traffic: {
        visits: number; impressions: number; clicks: number; ctr: number; avgPosition: number;
        sources: { organic: number; direct: number; referral: number; social: number; paid: number };
        devices: { desktop: number; mobile: number; tablet: number };
    };
    content: {
        score: number; readability: number; wordCountAvg: number; indexedPages: number; thinPages: number;
        topPages: { url: string; title: string; traffic: number; score: number }[];
    };
    keywords: Keyword[];
    competitors: Competitor[];
    aiVisibility: {
        score: number; sharePct: number; engines: AiEngine[];
        mentions: { prompt: string; summary: string }[];
    };
    issues: Issue[];
    recommendations: string[];
    sources: Record<string, DataSource>;
    createdAt: string;
    updatedAt: string;
}

export interface HistoryPoint { date: string; value: number }

export interface ProjectVersion {
    _id: string;
    snapshot: {
        name: string; liveUrl: string; repositoryUrl?: string; keywords: string[]; status: 'active' | 'inactive';
    };
    label: string;
    restoredFrom?: string | null;
    createdAt: string;
}

export interface SeoNotification {
    _id: string;
    project?: { _id: string; name: string; image?: string } | string;
    type: 'audit_complete' | 'score_drop' | 'score_gain' | 'issue' | 'system';
    severity: 'info' | 'success' | 'warning' | 'critical';
    title: string;
    message: string;
    read: boolean;
    meta?: Record<string, unknown>;
    createdAt: string;
}

export interface ReportResponse { project: Project; audit: Audit }

/* -------------------------------------------------------------------------- */
/*                                Endpoints                                    */
/* -------------------------------------------------------------------------- */

/** GET /projects/:id/report — latest snapshot + project (runs initial audit if none). */
export const getReport = async (id: string): Promise<ReportResponse> => {
    const res = await api.get(`/projects/${id}/report`);
    return { project: res.data.project, audit: res.data.audit };
};

/** POST /projects/:id/audit — run a fresh audit now. */
export const runAudit = async (id: string): Promise<Audit> => {
    const res = await api.post(`/projects/${id}/audit`);
    return res.data.audit;
};

/** GET /projects/:id/history?metric= — time-series for trend charts. */
export const getHistory = async (id: string, metric: string, limit = 30): Promise<HistoryPoint[]> => {
    const res = await api.get(`/projects/${id}/history`, { params: { metric, limit } });
    return res.data.series ?? [];
};

/** GET /projects/:id/audits — audit timeline. */
export const getAudits = async (id: string): Promise<Audit[]> => {
    const res = await api.get(`/projects/${id}/audits`);
    return res.data.audits ?? [];
};

/** GET /projects/:id/versions — change history. */
export const getVersions = async (id: string): Promise<ProjectVersion[]> => {
    const res = await api.get(`/projects/${id}/versions`);
    return res.data.versions ?? [];
};

/** POST /projects/:id/versions/:versionId/rollback — restore a prior version. */
export const rollbackVersion = async (id: string, versionId: string): Promise<Project> => {
    const res = await api.post(`/projects/${id}/versions/${versionId}/rollback`);
    return res.data.project;
};

/** GET /notifications — aggregate feed across all projects. */
export const getNotifications = async (): Promise<{ notifications: SeoNotification[]; unread: number }> => {
    const res = await api.get('/notifications');
    return { notifications: res.data.notifications ?? [], unread: res.data.unread ?? 0 };
};

/** PATCH /notifications/:id/read */
export const markNotificationRead = async (id: string): Promise<void> => {
    await api.patch(`/notifications/${id}/read`);
};

/** PATCH /notifications/read-all */
export const markAllNotificationsRead = async (): Promise<void> => {
    await api.patch('/notifications/read-all');
};

/* -------------------------------------------------------------------------- */
/*                                 Helpers                                     */
/* -------------------------------------------------------------------------- */

export const RATING_COLOR: Record<Rating, string> = {
    good: '#22c55e',
    'needs-improvement': '#f59e0b',
    poor: '#f43f5e',
    unknown: '#64748b',
};

export const SEVERITY_COLOR: Record<Severity, string> = {
    critical: '#f43f5e',
    warning: '#f59e0b',
    notice: '#38bdf8',
};

/** Maps a 0-100 score to a traffic-light color. */
export const scoreColor = (score: number): string =>
    score >= 80 ? '#22c55e' : score >= 60 ? '#a3e635' : score >= 40 ? '#f59e0b' : '#f43f5e';

export const scoreLabel = (score: number): string =>
    score >= 80 ? 'Good' : score >= 60 ? 'Fair' : score >= 40 ? 'Needs work' : 'Poor';

export const SOURCE_LABEL: Record<DataSource, string> = {
    pagespeed: 'Live · PageSpeed',
    claude: 'Live · Claude',
    simulated: 'Simulated',
};
