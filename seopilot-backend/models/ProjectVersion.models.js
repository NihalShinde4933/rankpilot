import mongoose from "mongoose";

/**
 * @ProjectVersion
 * Immutable snapshot of a project's editable config, written every time the
 * project changes. Powers the change-history timeline and "roll back to a
 * previous version if a change broke production" flow. SEO is continuous, so
 * we keep every version rather than overwriting.
 */
const ProjectVersionSchema = new mongoose.Schema({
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

    // The captured config at this point in time.
    snapshot: {
        name: { type: String },
        liveUrl: { type: String },
        repositoryUrl: { type: String },
        keywords: { type: [String], default: [] },
        status: { type: String, enum: ['active', 'inactive'] },
    },

    // Human label, e.g. "Created", "Updated keywords", "Rolled back to v3".
    label: { type: String, default: 'Updated' },

    // If this version was produced by a rollback, the id it was restored from.
    restoredFrom: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'ProjectVersion',
        default: null
    },

}, { timestamps: true });

ProjectVersionSchema.index({ project: 1, createdAt: -1 });

const ProjectVersion = mongoose.model('ProjectVersion', ProjectVersionSchema);
export default ProjectVersion;
