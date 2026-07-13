import mongoose from "mongoose";

/**
 * @KeywordSnapshot
 * One row per keyword per audit run, scoped by country/language. This is
 * separate from the embedded `keywords` array in `Audit` because we need
 * fast per-keyword time-series queries (trend lines, striking-distance
 * filters) without scanning full Audit documents.
 */
const KeywordSnapshotSchema = new mongoose.Schema({
    project: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    keyword: { type: String, required: true },
    country: { type: String, default: "us", index: true },
    language: { type: String, default: "en", index: true },
    position: { type: Number, default: 0 },
    previousPosition: { type: Number, default: 0 },
    volume: { type: Number, default: 0 },
    difficulty: { type: Number, default: 0 },
    intent: { type: String, enum: ["transactional", "informational", "navigational", "commercial"], default: "informational" },
    date: { type: Date, default: Date.now, index: true },
}, { timestamps: true });

KeywordSnapshotSchema.index({ project: 1, country: 1, language: 1, keyword: 1, date: -1 });

export default mongoose.model("KeywordSnapshot", KeywordSnapshotSchema);