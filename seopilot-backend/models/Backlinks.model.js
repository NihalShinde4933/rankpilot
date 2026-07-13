import mongoose from "mongoose";

/**
 * @BacklinkEvent
 * Records a gained/lost backlink for the project OR a tracked competitor.
 * Powers the Control Hub opportunity feed and the future Competitor Analysis
 * / Backlinks "New/Lost" tabs. Deduplicated by dedupeKey so scheduled reruns
 * don't spam duplicate alerts for the same event.
 */
const BacklinkEventSchema = new mongoose.Schema({
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    owner: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    subjectType: { type: String, enum: ["own", "competitor"], required: true },
    competitorDomain: { type: String }, // only set when subjectType === 'competitor'
    type: { type: String, enum: ["gained", "lost"], required: true },
    sourceDomain: { type: String, required: true },
    sourceAuthority: { type: Number, default: 0 },
    detectedAt: { type: Date, default: Date.now },
    opportunityDrafted: { type: Boolean, default: false },
    dedupeKey: { type: String, required: true, index: true }, // e.g. "lost:competitor.com:source.com"
}, { timestamps: true });

BacklinkEventSchema.index({ project: 1, createdAt: -1 });

export default mongoose.model("BacklinkEvent", BacklinkEventSchema);