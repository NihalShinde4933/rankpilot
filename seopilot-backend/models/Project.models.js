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
     * @Metrics
     * Populated by later crawl / Search Console ingestion steps.
     * Defaults to zero until that pipeline runs.
     */
    metrics: {
        liveRank: { type: Number, default: 0 },
        searchImpression: { type: Number, default: 0 },
        ctr: { type: Number, default: 0 },
        traffic: { type: Number, default: 0 }
    }

}, {
    timestamps: true
});

const Project = mongoose.model('Project', ProjectSchema);
export default Project;
