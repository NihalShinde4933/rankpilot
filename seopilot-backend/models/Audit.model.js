import mongoose from "mongoose";

/**
 * @Audit
 * One immutable snapshot per audit run. This collection IS the history:
 * every trend graph, timeline, and rollback reads from here. Each section
 * carries a `source` so the UI can badge real vs simulated data and real
 * providers can replace simulated ones later without a schema change.
 */

const IssueSchema = new mongoose.Schema({
    id: { type: String, required: true },
    category: { type: String, enum: ['technical', 'performance', 'content', 'onPage', 'traffic', 'aiVisibility'], required: true },
    severity: { type: String, enum: ['critical', 'warning', 'notice'], default: 'notice' },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    howToFix: { type: String, default: '' },
    // Optional impact estimate (0-100) used to rank "quick wins".
    impact: { type: Number, default: 0 },
}, { _id: false });

const KeywordSchema = new mongoose.Schema({
    term: { type: String, required: true },
    position: { type: Number, default: 0 },
    previousPosition: { type: Number, default: 0 },
    volume: { type: Number, default: 0 },
    difficulty: { type: Number, default: 0 },
    url: { type: String, default: '' },
    // Search intent classification + whether it's an AI/LLM-visibility vector.
    intent: { type: String, enum: ['transactional', 'informational', 'navigational', 'commercial'], default: 'informational' },
    aiTerm: { type: Boolean, default: false },
}, { _id: false });

const CompetitorSchema = new mongoose.Schema({
    domain: { type: String, required: true },
    overlapPct: { type: Number, default: 0 },
    authority: { type: Number, default: 0 },
    commonKeywords: { type: Number, default: 0 },
    estimatedTraffic: { type: Number, default: 0 },
}, { _id: false });

const WebVitalSchema = new mongoose.Schema({
    value: { type: Number, default: 0 },
    rating: { type: String, enum: ['good', 'needs-improvement', 'poor', 'unknown'], default: 'unknown' },
}, { _id: false });

const AuditSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        required: true,
        index: true
    },
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    trigger: { type: String, enum: ['manual', 'scheduled', 'initial'], default: 'manual' },

    /**
     * @Scores  0-100 health scores. `overallScore` is the weighted roll-up.
     */
    overallScore: { type: Number, default: 0 },
    scores: {
        technical: { type: Number, default: 0 },
        performance: { type: Number, default: 0 },
        content: { type: Number, default: 0 },
        onPage: { type: Number, default: 0 },
        traffic: { type: Number, default: 0 },
        aiVisibility: { type: Number, default: 0 },
    },

    /**
     * @CoreWebVitals  Real values from PageSpeed when available.
     */
    coreWebVitals: {
        lcp: { type: WebVitalSchema, default: () => ({}) },   // Largest Contentful Paint (s)
        cls: { type: WebVitalSchema, default: () => ({}) },   // Cumulative Layout Shift
        inp: { type: WebVitalSchema, default: () => ({}) },   // Interaction to Next Paint (ms)
        fcp: { type: WebVitalSchema, default: () => ({}) },   // First Contentful Paint (s)
        ttfb: { type: WebVitalSchema, default: () => ({}) },  // Time to First Byte (ms)
    },

    /**
     * @Lighthouse category scores (0-100), real from PageSpeed.
     */
    lighthouse: {
        performance: { type: Number, default: 0 },
        seo: { type: Number, default: 0 },
        accessibility: { type: Number, default: 0 },
        bestPractices: { type: Number, default: 0 },
    },

    /**
     * @Traffic  Simulated until Search Console / analytics is wired.
     */
    traffic: {
        visits: { type: Number, default: 0 },
        impressions: { type: Number, default: 0 },
        clicks: { type: Number, default: 0 },
        ctr: { type: Number, default: 0 },
        avgPosition: { type: Number, default: 0 },
        sources: {
            organic: { type: Number, default: 0 },
            direct: { type: Number, default: 0 },
            referral: { type: Number, default: 0 },
            social: { type: Number, default: 0 },
            paid: { type: Number, default: 0 },
        },
        devices: {
            desktop: { type: Number, default: 0 },
            mobile: { type: Number, default: 0 },
            tablet: { type: Number, default: 0 },
        },
    },

    /**
     * @Content  Content quality signals (simulated).
     */
    content: {
        score: { type: Number, default: 0 },
        readability: { type: Number, default: 0 },
        wordCountAvg: { type: Number, default: 0 },
        indexedPages: { type: Number, default: 0 },
        thinPages: { type: Number, default: 0 },
        topPages: [{
            url: { type: String },
            title: { type: String },
            traffic: { type: Number, default: 0 },
            score: { type: Number, default: 0 },
            _id: false,
        }],
    },

    keywords: { type: [KeywordSchema], default: [] },
    competitors: { type: [CompetitorSchema], default: [] },

    /**
     * @AiVisibility  Presence across AI answer engines (Claude or simulated).
     */
    aiVisibility: {
        score: { type: Number, default: 0 },
        sharePct: { type: Number, default: 0 },
        engines: [{
            name: { type: String },      // e.g. "ChatGPT", "Claude", "Perplexity", "Gemini"
            mentioned: { type: Boolean, default: false },
            sentiment: { type: String, enum: ['positive', 'neutral', 'negative', 'absent'], default: 'absent' },
            rank: { type: Number, default: 0 },
            _id: false,
        }],
        mentions: [{
            prompt: { type: String },
            summary: { type: String },
            _id: false,
        }],
    },

    /**
     * @OnPage  Real on-page signals parsed from the live page HTML (crawled).
     */
    onPage: {
        title: { type: String, default: '' },
        titleLength: { type: Number, default: 0 },
        metaDescription: { type: String, default: '' },
        metaLength: { type: Number, default: 0 },
        canonical: { type: String, default: '' },
        headings: {
            h1: { type: Number, default: 0 },
            h2: { type: Number, default: 0 },
            h3: { type: Number, default: 0 },
            h4: { type: Number, default: 0 },
            h5: { type: Number, default: 0 },
            h6: { type: Number, default: 0 },
        },
        imagesMissingAlt: { type: Number, default: 0 },
        imageCount: { type: Number, default: 0 },
        wordCount: { type: Number, default: 0 },
        hasSitemap: { type: Boolean, default: false },
        hasRobots: { type: Boolean, default: false },
        keywordCounts: [{
            term: { type: String },
            count: { type: Number, default: 0 },
            _id: false,
        }],
    },

    /**
     * @Backlinks  Off-page authority signals (simulated, provider-ready).
     */
    backlinks: {
        total: { type: Number, default: 0 },
        referringDomains: { type: Number, default: 0 },
        domainStrength: { type: Number, default: 0 },
        pageStrength: { type: Number, default: 0 },
        dofollowPct: { type: Number, default: 0 },
        nofollowPct: { type: Number, default: 0 },
        eduGovCount: { type: Number, default: 0 },
        topLinks: [{
            sourceDomain: { type: String },
            authority: { type: Number, default: 0 },
            type: { type: String, enum: ['dofollow', 'nofollow'], default: 'dofollow' },
            anchor: { type: String },
            _id: false,
        }],
        // Broken competitor links → outreach opportunities.
        competitorLeakage: [{
            competitor: { type: String },
            brokenUrl: { type: String },
            linkingDomain: { type: String },
            contactUrl: { type: String },
            authority: { type: Number, default: 0 },
            _id: false,
        }],
    },

    /**
     * @LocalSocial  Local + social presence (simulated; scripts may be LLM-authored).
     */
    localSocial: {
        gbpCompleteness: { type: Number, default: 0 },
        reviewCount: { type: Number, default: 0 },
        avgRating: { type: Number, default: 0 },
        hasLocalSchema: { type: Boolean, default: false },
        profiles: [{
            network: { type: String },
            followers: { type: Number, default: 0 },
            connected: { type: Boolean, default: false },
            _id: false,
        }],
        outreachScripts: [{
            network: { type: String },
            script: { type: String },
            _id: false,
        }],
        reviewSentiment: {
            positive: { type: Number, default: 0 },
            neutral: { type: Number, default: 0 },
            negative: { type: Number, default: 0 },
        },
        recentReviews: [{
            author: { type: String },
            rating: { type: Number },
            text: { type: String },
            publishedAt: { type: String },
            _id: false,
        }],
    },

    issues: { type: [IssueSchema], default: [] },
    recommendations: { type: [String], default: [] },

    /**
     * @Sources  Per-section provenance: 'pagespeed' | 'simulated' | 'claude'.
     */
    sources: {
        type: Map,
        of: String,
        default: {},
    },

}, { timestamps: true });

// Fast "latest snapshot" + time-series reads, scoped per project.
AuditSchema.index({ project: 1, createdAt: -1 });

const Audit = mongoose.model('Audit', AuditSchema);
export default Audit;
