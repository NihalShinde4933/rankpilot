import Project from "../models/Project.models.js";
import ProjectVersion from "../models/ProjectVersion.models.js";
import { LinkTokenGenerator } from "../utils/SecureGenerate.utils.js";
import { uploadToCloudinary, deleteFromCloudinary } from "../config/Cloudinary.config.js";

/**
 * Captures the project's current editable config as an immutable version,
 * powering the change-history timeline and rollback. Best-effort (never blocks
 * the main write).
 */
const snapshotVersion = async (project, label, restoredFrom = null) => {
    try {
        await ProjectVersion.create({
            project: project._id,
            owner: project.owner,
            snapshot: {
                name: project.name,
                liveUrl: project.liveUrl,
                repositoryUrl: project.repositoryUrl,
                keywords: project.keywords,
                status: project.status,
            },
            label,
            restoredFrom,
        });
    } catch (err) {
        console.warn(`[ProjectVersion] snapshot failed: ${err.message}`);
    }
};

export { snapshotVersion };

/**
 * Normalises the keywords field, which can arrive as a JSON string
 * (multipart form-data) or as a real array (JSON body). Caps at 10.
 */
const parseKeywords = (raw) => {
    let keywords = raw;
    if (typeof keywords === 'string') {
        try {
            keywords = JSON.parse(keywords);
        } catch {
            keywords = keywords.trim() ? [keywords.trim()] : [];
        }
    }
    if (!Array.isArray(keywords)) keywords = [];
    return keywords.map((k) => String(k).trim()).filter(Boolean).slice(0, 10);
};

/**
 * @CreateProjectController
 * Deploys a new project for the authenticated user. Accepts an optional
 * brand image (multipart `image` field) which is pushed to Cloudinary.
 */
export const CreateProjectController = async (req, res) => {
    try {
        const { name, liveUrl, repositoryUrl } = req.body;

        if (!name || !liveUrl) {
            return res.status(400).json({
                message: "Project name and live target URL are required.",
                success: false
            });
        }

        const keywords = parseKeywords(req.body.keywords);

        let image = undefined;
        let imagePublicId = undefined;
        if (req.file) {
            const uploaded = await uploadToCloudinary(req.file.buffer);
            image = uploaded.secure_url;
            imagePublicId = uploaded.public_id;
        }

        const project = new Project({
            owner: req.user._id,
            name,
            liveUrl,
            repositoryUrl,
            keywords,
            image,
            imagePublicId,
            verificationToken: LinkTokenGenerator(),
        });

        await project.save();
        await snapshotVersion(project, 'Created');

        return res.status(201).json({
            status: 'success',
            message: 'Project deployed successfully.',
            project,
        });
    } catch (error) {
        return res.status(500).json({ message: `Internal server pipeline leak: ${error.message}`, success: false });
    }
};

/**
 * @GetProjectsController
 * Lists every project owned by the authenticated user, newest first.
 */
export const GetProjectsController = async (req, res) => {
    try {
        const projects = await Project.find({ owner: req.user._id }).sort({ createdAt: -1 });
        return res.status(200).json({ status: 'success', projects });
    } catch (error) {
        return res.status(500).json({ message: `Internal server pipeline leak: ${error.message}`, success: false });
    }
};

/**
 * @GetProjectByIdController
 * Fetches a single project, scoped to the owner (404 if not theirs).
 */
export const GetProjectByIdController = async (req, res) => {
    try {
        const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
        if (!project) {
            return res.status(404).json({ message: "Project not found.", success: false });
        }
        return res.status(200).json({ status: 'success', project });
    } catch (error) {
        return res.status(500).json({ message: `Internal server pipeline leak: ${error.message}`, success: false });
    }
};

/**
 * @UpdateProjectController
 * Patches whitelisted fields (status toggle, rename, keywords, etc.).
 */
export const UpdateProjectController = async (req, res) => {
    try {
        const allowed = ['name', 'liveUrl', 'repositoryUrl', 'status', 'keywords'];
        const updates = {};
        for (const key of allowed) {
            if (req.body[key] !== undefined) {
                updates[key] = key === 'keywords' ? parseKeywords(req.body[key]) : req.body[key];
            }
        }

        const project = await Project.findOneAndUpdate(
            { _id: req.params.id, owner: req.user._id },
            { $set: updates },
            { new: true, runValidators: true }
        );

        if (!project) {
            return res.status(404).json({ message: "Project not found.", success: false });
        }

        const changed = Object.keys(updates).join(', ');
        await snapshotVersion(project, changed ? `Updated ${changed}` : 'Updated');

        return res.status(200).json({
            status: 'success',
            message: 'Project updated.',
            project,
        });
    } catch (error) {
        return res.status(500).json({ message: `Internal server pipeline leak: ${error.message}`, success: false });
    }
};

/**
 * @DeleteProjectController
 * Removes the project and best-effort cleans up its Cloudinary asset.
 */
export const DeleteProjectController = async (req, res) => {
    try {
        const project = await Project.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
        if (!project) {
            return res.status(404).json({ message: "Project not found.", success: false });
        }

        if (project.imagePublicId) {
            await deleteFromCloudinary(project.imagePublicId).catch(() => {});
        }

        return res.status(200).json({ status: 'success', message: 'Project deleted.' });
    } catch (error) {
        return res.status(500).json({ message: `Internal server pipeline leak: ${error.message}`, success: false });
    }
};
