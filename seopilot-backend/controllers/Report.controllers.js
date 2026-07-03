import Project from "../models/Project.models.js";
import Audit from "../models/Audit.models.js";
import ProjectVersion from "../models/ProjectVersion.models.js";
import Notification from "../models/Notification.models.js";
import { runAudit } from "../services/Audit.service.js";
import { snapshotVersion } from "./Project.controllers.js";

/** Loads a project scoped to the authenticated owner, or null. */
const ownedProject = (req) => Project.findOne({ _id: req.params.id, owner: req.user._id });

/**
 * @RunAuditController — POST /projects/:id/audit
 * Runs the full audit pipeline now and returns the fresh snapshot.
 */
export const RunAuditController = async (req, res) => {
    try {
        const project = await ownedProject(req);
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        const audit = await runAudit(project, 'manual');
        return res.status(201).json({ status: 'success', message: 'Audit complete.', audit });
    } catch (error) {
        return res.status(500).json({ message: `Audit pipeline failed: ${error.message}`, success: false });
    }
};

/**
 * @GetReportController — GET /projects/:id/report
 * Latest audit snapshot (powers every report page). Runs an initial audit if
 * none exists yet so the UI always has data to show.
 */
export const GetReportController = async (req, res) => {
    try {
        const project = await ownedProject(req);
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        let audit = await Audit.findOne({ project: project._id }).sort({ createdAt: -1 });
        if (!audit) {
            audit = await runAudit(project, 'initial');
        }
        return res.status(200).json({ status: 'success', project, audit });
    } catch (error) {
        return res.status(500).json({ message: `Failed to load report: ${error.message}`, success: false });
    }
};

/**
 * @GetHistoryController — GET /projects/:id/history?metric=&limit=
 * Time-series of a metric across snapshots (oldest → newest) for trend charts.
 * `metric` supports dotted paths, e.g. "overallScore", "scores.technical",
 * "traffic.visits", "coreWebVitals.lcp.value".
 */
export const GetHistoryController = async (req, res) => {
    try {
        const project = await ownedProject(req);
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        const metric = req.query.metric || 'overallScore';
        const limit = Math.min(parseInt(req.query.limit, 10) || 30, 180);

        const audits = await Audit.find({ project: project._id })
            .sort({ createdAt: -1 })
            .limit(limit)
            .lean();

        const pick = (obj, path) => path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), obj);

        const series = audits
            .reverse()
            .map((a) => ({ date: a.createdAt, value: pick(a, metric) ?? 0 }));

        return res.status(200).json({ status: 'success', metric, series });
    } catch (error) {
        return res.status(500).json({ message: `Failed to load history: ${error.message}`, success: false });
    }
};

/**
 * @GetAuditsController — GET /projects/:id/audits
 * Lightweight list of past audits (timeline).
 */
export const GetAuditsController = async (req, res) => {
    try {
        const project = await ownedProject(req);
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        const audits = await Audit.find({ project: project._id })
            .sort({ createdAt: -1 })
            .limit(50)
            .select('overallScore scores trigger createdAt')
            .lean();

        return res.status(200).json({ status: 'success', audits });
    } catch (error) {
        return res.status(500).json({ message: `Failed to load audits: ${error.message}`, success: false });
    }
};

/**
 * @GetVersionsController — GET /projects/:id/versions
 * Change-history timeline for the project config.
 */
export const GetVersionsController = async (req, res) => {
    try {
        const project = await ownedProject(req);
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        const versions = await ProjectVersion.find({ project: project._id })
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();

        return res.status(200).json({ status: 'success', versions });
    } catch (error) {
        return res.status(500).json({ message: `Failed to load versions: ${error.message}`, success: false });
    }
};

/**
 * @RollbackVersionController — POST /projects/:id/versions/:versionId/rollback
 * Restores the project's config to a prior version and records the rollback as
 * a new version (so history stays append-only).
 */
export const RollbackVersionController = async (req, res) => {
    try {
        const project = await ownedProject(req);
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        const version = await ProjectVersion.findOne({ _id: req.params.versionId, project: project._id });
        if (!version) return res.status(404).json({ message: "Version not found.", success: false });

        const s = version.snapshot;
        project.name = s.name;
        project.liveUrl = s.liveUrl;
        project.repositoryUrl = s.repositoryUrl;
        project.keywords = s.keywords;
        project.status = s.status;
        await project.save();

        await snapshotVersion(project, `Rolled back to ${new Date(version.createdAt).toLocaleString()}`, version._id);

        return res.status(200).json({ status: 'success', message: 'Project restored.', project });
    } catch (error) {
        return res.status(500).json({ message: `Rollback failed: ${error.message}`, success: false });
    }
};

/**
 * @GetNotificationsController — GET /projects/:id/notifications
 * Notifications for a single project.
 */
export const GetNotificationsController = async (req, res) => {
    try {
        const project = await ownedProject(req);
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        const notifications = await Notification.find({ project: project._id, owner: req.user._id })
            .sort({ createdAt: -1 })
            .limit(50)
            .lean();

        return res.status(200).json({ status: 'success', notifications });
    } catch (error) {
        return res.status(500).json({ message: `Failed to load notifications: ${error.message}`, success: false });
    }
};

/**
 * @MarkNotificationReadController — PATCH /projects/:id/notifications/:nid/read
 */
export const MarkNotificationReadController = async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.nid, owner: req.user._id },
            { $set: { read: true } },
            { new: true }
        );
        if (!notification) return res.status(404).json({ message: "Notification not found.", success: false });
        return res.status(200).json({ status: 'success', notification });
    } catch (error) {
        return res.status(500).json({ message: `Failed to update notification: ${error.message}`, success: false });
    }
};
