import api from './api';
import type { Project } from './api';

/* -------------------------------------------------------------------------- */
/*                                   Types                                     */
/* -------------------------------------------------------------------------- */

export type DataSource = 'pagespeed' | 'simulated' | 'claude' | 'crawled';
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

export type KeywordIntent = 'transactional' | 'informational' | 'navigational' | 'commercial';

export interface Keyword {
    term: string;
    position: number;
    previousPosition: number;
    volume: number;
    difficulty: number;
    url: string;
    intent: KeywordIntent;
    aiTerm: boolean;
}

export interface OnPage {
    title: string;
    titleLength: number;
    metaDescription: string;
    metaLength: number;
    canonical: string;
    headings: { h1: number; h2: number; h3: number; h4: number; h5: number; h6: number };
    imageCount: number;
    imagesMissingAlt: number;
    wordCount: number;
    hasSitemap: boolean;
    hasRobots: boolean;
    keywordCounts: { term: string; count: number }[];
}

export interface Backlinks {
    total: number;
    referringDomains: number;
    domainStrength: number;
    pageStrength: number;
    dofollowPct: number;
    nofollowPct: number;
    eduGovCount: number;
    topLinks: { sourceDomain: string; authority: number; type: 'dofollow' | 'nofollow'; anchor: string }[];
    competitorLeakage: { competitor: string; brokenUrl: string; linkingDomain: string; contactUrl: string; authority: number }[];
}

export interface LocalSocial {
    gbpCompleteness: number;
    reviewCount: number;
    avgRating: number;
    hasLocalSchema: boolean;
    profiles: { network: string; followers: number; connected: boolean }[];
    outreachScripts: { network: string; script: string }[];
    reviewSentiment?: { positive: number; neutral: number; negative: number };
    recentReviews?: { author: string; rating: number; text: string; publishedAt: string }[];
}

export interface PathMapping {
    repoPath: string;
    liveUrl: string;
}

export interface ProjectSettings {
    name: string;
    liveUrl: string;
    repositoryUrl: string;
    pathMappings: PathMapping[];
    verificationToken: string;
    githubConnected: boolean;
    gscConnected: boolean;
    githubRepoFullName?: string;
    allowAutoPR?: boolean;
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
    onPage: OnPage;
    backlinks: Backlinks;
    localSocial: LocalSocial;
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

export interface ControlHubData {
    scores: { overall: number; technical: number; onPage: number; content: number; traffic: number; aiVisibility: number } | null;
    scoreTrend: { date: string; overall: number }[];
    priorities: { id: string; title: string; reason: string; category: string; impactScore: number; status: string }[];
    opportunityFeed: { id: string; type: string; summary: string; createdAt: string }[];
    criticalIssuesCount: number;
    traffic: { gscConnected: boolean; message?: string; data: any };
    overallInsights: { authorityScore: number | null; referringDomains: number | null; organicTraffic: number | null; organicKeywords: number | null; paidKeywords: number | null };
    technical: { summary: any; detailLink: string };
    onPage: { summary: any; detailLink: string };
    aiVisibility: { mentions: number; citedPages: number; engines: AiEngine[]; estimated: boolean; detailLink: string } | null;
}

export interface GeoOption { code: string; name: string; locationCode?: number }


export interface CompetitorOverviewRow {
    domain: string;
    authorityScore: number | null;
    referringDomains: number | null;
    organicTraffic: number | null;
    organicKeywords: number | null;
    lastUpdated?: string | null;
}

export interface CompetitorTrend {
    domain: string;
    series: { date: string; authorityScore: number; referringDomains: number }[];
}

export interface CompetitorOpportunity {
    id: string;
    competitorDomain: string;
    sourceDomain: string;
    sourceAuthority: number;
    detectedAt: string;
    contactUrl: string;
}

export interface CompetitorAnalysisData {
    overview: CompetitorOverviewRow[];
    trends: CompetitorTrend[];
    opportunities: CompetitorOpportunity[];
    competitorCount: number;
}

export interface KeywordIdea {
    keyword: string;
    volume: number;
    difficulty: number;
    cpc: number;
    intent: string;
}

export interface ContentBrief {
    title: string;
    targetKeyword: string;
    outline: string[];
    talkingPoints: string[];
    suggestedWordCount: number;
}

export interface GitHubRepo { fullName: string; defaultBranch: string; private: boolean }


export interface CodeRecommendation {
    id: string; title: string; reason: string; status: string;
    codeChange?: { filePath: string; diff: string; applied: boolean };
}

export interface ChannelRow { channel: string; sessions: number }

export interface TrafficPoint { date: string; traffic: number; impressions: number; ctr: number; position: number }
export interface DimensionRow { key: string; clicks: number; impressions: number; ctr: number; position: number }

export interface TrafficAnalysisData {
    gscConnected: boolean;
    ga4Connected: boolean; // new
    trend: TrafficPoint[] | null;
    devices: DimensionRow[] | ChannelRow[] | null; // shape varies by source now
    topQueries: DimensionRow[] | null;
    topPages: DimensionRow[] | null;
    channels: { sources: ChannelRow[] | Record<string, number>; estimated: boolean } | null;
}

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

/** GET /projects/:id/settings */
export const getSettings = async (id: string): Promise<ProjectSettings> => {
    const res = await api.get(`/projects/${id}/settings`);
    return res.data.settings;
};

/** PATCH /projects/:id/settings */
export const updateSettings = async (
    id: string,
    input: { repositoryUrl?: string; pathMappings?: PathMapping[] },
): Promise<ProjectSettings> => {
    const res = await api.patch(`/projects/${id}/settings`, input);
    return res.data.settings;
};

export const getControlHub = async (id: string, country: string, language: string): Promise<ControlHubData> => {
    const res = await api.get(`/projects/${id}/control-hub`, { params: { country, language } });
    return res.data;
};

export const getGeoOptions = async (): Promise<{ countries: GeoOption[]; languages: GeoOption[] }> => {
    const res = await api.get(`/geo`);
    return { countries: res.data.countries, languages: res.data.languages };
};

export const approveRecommendation = async (id: string) => {
    const res = await api.patch(`/recommendations/${id}/approve`);
    console.log('approveRecommendation res.data:', res.data);
    return res.data;
};

export const dismissRecommendation = async (id: string) => {
    const res = await api.patch(`/recommendations/${id}/dismiss`);
    return res.data;
};

export const getGscInfo = async (): Promise<{ serviceAccountEmail: string | null }> => {
    const res = await api.get('/gsc/info');
    return res.data;
};

export const verifyGscAccess = async (projectId: string): Promise<{ connected: boolean }> => {
    const res = await api.post(`/gsc/${projectId}/verify`);
    return res.data;
};

export const getCompetitorAnalysis = async (id: string, country: string, language: string): Promise<CompetitorAnalysisData> => {
    const res = await api.get(`/projects/${id}/competitor-analysis`, { params: { country, language } });
    return res.data;
};

export const addCompetitor = async (id: string, domain: string) => {
    const res = await api.post(`/projects/${id}/competitors`, { domain });
    return res.data.competitors;
};

export const removeCompetitor = async (id: string, domain: string) => {
    const res = await api.delete(`/projects/${id}/competitors/${domain}`);
    return res.data.competitors;
};

export const getContentIdeas = async (id: string, country: string, language: string): Promise<KeywordIdea[]> => {
    const res = await api.get(`/projects/${id}/content-ideas`, { params: { country, language } });
    return res.data.ideas ?? [];
};

export const generateContentBrief = async (id: string, keyword: string, intent: string): Promise<ContentBrief> => {
    const res = await api.post(`/projects/${id}/content-brief`, { keyword, intent });
    return res.data.brief;
};

export const getPageOptimizerData = async (id: string): Promise<{ onPage: OnPage | null; issues: Issue[]; message?: string }> => {
    const res = await api.get(`/projects/${id}/page-optimizer`);
    return res.data;
};


export const getGithubRepos = async (projectId: string): Promise<GitHubRepo[]> => {
    const res = await api.get(`/github-integration/${projectId}/repos`);
    return res.data.repos ?? [];
};

export const selectGithubRepo = async (projectId: string, repoFullName: string, defaultBranch: string) => {
    const res = await api.post(`/github-integration/${projectId}/select-repo`, { repoFullName, defaultBranch });
    return res.data;
};

export const updateAllowAutoPR = async (projectId: string, allowAutoPR: boolean) => {
    const res = await api.patch(`/projects/${projectId}/settings`, { allowAutoPR });
    return res.data.settings;
};

export const getCodeRecommendations = async (projectId: string): Promise<CodeRecommendation[]> => {
    const res = await api.get(`/projects/${projectId}/recommendations`, { params: { effort: 'code,structural' } });
    return res.data.recommendations ?? [];
};


export const getTrafficAnalysis = async (id: string): Promise<TrafficAnalysisData> => {
    const res = await api.get(`/projects/${id}/traffic-analysis`);
    return res.data;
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
    crawled: 'Live · Crawled',
    simulated: 'Simulated',
};
