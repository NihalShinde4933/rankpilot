import mongoose from "mongoose";

/**
 * @Notification
 * Alerts surfaced to the maintainer — an audit finished, a score moved, a
 * critical issue appeared. Written by the audit pipeline (manual or scheduled)
 * so the maintainer is kept in the loop as SEO health changes over time.
 */
const NotificationSchema = new mongoose.Schema({
    owner: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
        index: true
    },
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Project',
        index: true
    },

    type: {
        type: String,
        enum: ['audit_complete', 'score_drop', 'score_gain', 'issue', 'system'],
        default: 'system'
    },
    severity: {
        type: String,
        enum: ['info', 'success', 'warning', 'critical'],
        default: 'info'
    },

    title: { type: String, required: true },
    message: { type: String, default: '' },

    read: { type: Boolean, default: false },

    // Free-form context (e.g. { delta: -8, from: 72, to: 64, auditId }).
    meta: { type: mongoose.Schema.Types.Mixed, default: {} },

}, { timestamps: true });

NotificationSchema.index({ owner: 1, createdAt: -1 });

const Notification = mongoose.model('Notification', NotificationSchema);
export default Notification;
