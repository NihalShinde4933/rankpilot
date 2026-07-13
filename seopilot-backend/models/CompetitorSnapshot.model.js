import mongoose from "mongoose";

const CompetitorSnapshotSchema = new mongoose.Schema({
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    competitorDomain: { type: String, required: true },
    country: { type: String, default: "us" },
    language: { type: String, default: "en" },
    overallScore: { type: Number, default: 0 }, // for Control Hub trend-line overlay
    authorityScore: { type: Number, default: 0 },
    referringDomains: { type: Number, default: 0 },
    organicTraffic: { type: Number, default: 0 },
    organicKeywords: { type: Number, default: 0 },
    date: { type: Date, default: Date.now, index: true },
    lastBacklinkSourceDomains: { type: [String], default: [] },
}, { timestamps: true });

CompetitorSnapshotSchema.index({ project: 1, competitorDomain: 1, date: -1 });

export default mongoose.model("CompetitorSnapshot", CompetitorSnapshotSchema);