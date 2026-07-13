import Project from "../models/Project.models.js";
import { snapshotVersion } from "./Project.controllers.js";

/**
 * Normalises the path-sync table: keeps only rows with both a repo path and a
 * live URL, trims them, and caps the list.
 */
const parsePathMappings = (raw) => {
    if (!Array.isArray(raw)) return undefined;
    return raw
        .map((m) => ({
            repoPath: String(m?.repoPath ?? '').trim(),
            liveUrl: String(m?.liveUrl ?? '').trim(),
        }))
        .filter((m) => m.repoPath && m.liveUrl)
        .slice(0, 100);
};

/**
 * @GetSettingsController — GET /projects/:id/settings
 * Returns the project's infrastructure settings (repo connection, path-sync
 * table, verification token). Owner-scoped.
 */
export const GetSettingsController = async (req, res) => {
    try {
        const project = await Project.findOne({ _id: req.params.id, owner: req.user._id })
            .select('name liveUrl repositoryUrl pathMappings verificationToken');
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        return res.status(200).json({
            status: 'success',
            settings: {
                name: project.name,
                liveUrl: project.liveUrl,
                repositoryUrl: project.repositoryUrl || '',
                pathMappings: project.pathMappings || [],
                verificationToken: project.verificationToken || '',
                githubConnected: Boolean(project.repositoryUrl),
                gscConnected: !!project.integrations?.gsc?.connected,
                ga4Connected: !!project.integrations?.ga4?.connected,
                ga4PropertyId: project.integrations?.ga4?.propertyId || '',
            },
        });
    } catch (error) {
        return res.status(500).json({ message: `Failed to load settings: ${error.message}`, success: false });
    }
};

/**
 * @UpdateSettingsController — PATCH /projects/:id/settings
 * Persists whitelisted settings (repositoryUrl, pathMappings) and records a
 * project version so the change is in the rollback history.
 */
export const UpdateSettingsController = async (req, res) => {
    try {
        const updates = {};
        if (req.body.repositoryUrl !== undefined) updates.repositoryUrl = String(req.body.repositoryUrl).trim();
        const mappings = parsePathMappings(req.body.pathMappings);
        if (mappings !== undefined) updates.pathMappings = mappings;

        const project = await Project.findOneAndUpdate(
            { _id: req.params.id, owner: req.user._id },
            { $set: updates },
            { new: true, runValidators: true }
        );
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        await snapshotVersion(project, 'Updated settings');

        return res.status(200).json({
            status: 'success',
            message: 'Settings saved.',
            settings: {
                name: project.name,
                liveUrl: project.liveUrl,
                repositoryUrl: project.repositoryUrl || '',
                pathMappings: project.pathMappings || [],
                verificationToken: project.verificationToken || '',
                githubConnected: Boolean(project.repositoryUrl),
                gscConnected: !!project.integrations?.gsc?.connected,
            },
        });
    } catch (error) {
        return res.status(500).json({ message: `Failed to save settings: ${error.message}`, success: false });
    }
};
