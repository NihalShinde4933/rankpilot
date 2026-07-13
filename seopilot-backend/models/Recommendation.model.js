import mongoose from "mongoose";

const RecommendationSchema = new mongoose.Schema({
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    category: {
        type: String,
        enum: ["technical", "onPage", "content", "keyword", "backlink", "aiVisibility", "competitor"],
        required: true,
    },
    title: { type: String, required: true },
    reason: { type: String, required: true }, // one-line "why this matters"
    severity: { type: String, enum: ["critical", "warning", "notice"], default: "notice" },
    trafficPotential: { type: Number, default: 30 }, // 0-100, normalized per-project
    effort: { type: String, enum: ["content", "structural", "code"], default: "content" },
    impactScore: { type: Number, required: true, index: true },
    status: { type: String, enum: ["open", "approved", "dismissed", "applied"], default: "open", index: true },
    country: { type: String, default: "us" },
    language: { type: String, default: "en" },
    // Optional payload for code-type recommendations (diff to apply / PR)
    codeChange: {
        filePath: String,
        diff: String,
        applied: { type: Boolean, default: false },
    },
    sourceAuditId: { type: mongoose.Schema.Types.ObjectId, ref: "Audit" },
    dedupeKey: { type: String, index: true }, // e.g. "backlink:competitor.com:source.com"
}, { timestamps: true });

RecommendationSchema.index({ project: 1, country: 1, language: 1, status: 1, impactScore: -1 });

export default mongoose.model("Recommendation", RecommendationSchema);