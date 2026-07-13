import mongoose from "mongoose";

const ProjectSchema = new mongoose.Schema({
    /**
     * @Ownership
     * Every project belongs to exactly one user. Scoped on all queries.
     */
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },

    /**
     * @CoreIdentity
     */
    name: {
        type: String,
        required: [true, "Project name is required"],
        trim: true
    },
    liveUrl: {
        type: String,
        required: [true, "Live target domain URL is required"],
        trim: true
    },
    repositoryUrl: {
        type: String,
        trim: true
    },

    /**
     * @BrandAsset
     * Cloudinary secure URL + public id (the id lets us delete the asset later).
     */
    image: {
        type: String
    },
    imagePublicId: {
        type: String
    },

    /**
     * @TargetingConfig
     */
    keywords: {
        type: [String],
        default: []
    },
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'inactive'
    },

    /**
     * @SearchEngineVerification
     * Token injected as a meta tag on the user's site. Generated server-side.
     */
    verificationToken: {
        type: String
    },

    /**
     * @PathSync
     * Settings page mapping table: connects repository files to their live
     * production URLs so the (future) crawl→patch→PR engine knows what to edit.
     */
    pathMappings: {
        type: [{
            repoPath: { type: String, required: true, trim: true },
            liveUrl: { type: String, required: true, trim: true },
        }],
        default: [],
    },

    /**
     * @Metrics
     * Populated by later crawl / Search Console ingestion steps.
     * Defaults to zero until that pipeline runs.
     */
    metrics: {
        liveRank: { type: Number, default: 0 },
        searchImpression: { type: Number, default: 0 },
        ctr: { type: Number, default: 0 },
        traffic: { type: Number, default: 0 }
    },

    /**
     * @CompetitorTracking
     * Competitor domains to track for backlink and keyword changes.
     */
    competitors: [{ domain: String, addedAt: Date }],
    trackedLocales: [{ country: String, language: String }],
    integrations: {
        gsc: {
            connected: { type: Boolean, default: false },
            refreshToken: { type: String },
        },
        ga4: {
            connected: { type: Boolean, default: false },
            propertyId: { type: String },
        },
        github: {
            connected: { type: Boolean, default: false },
            accessToken: { type: String },
            repoFullName: { type: String }, // e.g. "nihal/seopilot-ai"
            defaultBranch: { type: String, default: "main" },
            allowAutoPR: { type: Boolean, default: false },
        },
    },

    /**
     * @CompetitorTracking
     * Competitor domains to track for backlink and keyword changes.
     * Each competitor has a domain and the date it was added.
     * This allows us to track when competitors were added and potentially remove them later.
     * The default is an empty array, meaning no competitors are being tracked initially.
     * Each competitor object must have a domain (string) and an addedAt date (defaulting to now).
     * This structure allows for easy expansion in the future if we want to add more fields to competitors.
     * The competitors field is an array of objects, each representing a competitor with its domain and added date.
     * This design choice allows for flexibility in managing multiple competitors for a project.
     * The addedAt field is automatically set to the current date when a new competitor is added, providing a timestamp for tracking purposes.
     * Overall, this structure supports the goal of monitoring competitor activity and performance over time.
     */
    competitors: {
        type: [{
            domain: { type: String, required: true, trim: true },
            addedAt: { type: Date, default: Date.now },
        }],
        default: [],
        lastBacklinkSourceDomains: { type: [String], default: [] },
    },

}, {
    timestamps: true
});

const Project = mongoose.model('Project', ProjectSchema);
export default Project;
