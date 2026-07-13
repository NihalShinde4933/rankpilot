import Project from "../models/Project.models.js";
import { getGithubAuthUrl, exchangeCodeForToken, listUserRepos } from "../services/GithubIntegrations.service.js";

export const ConnectGithubController = (req, res) => {
    const { projectId } = req.query;
    if (!projectId) return res.status(400).json({ message: "projectId required", success: false });
    return res.redirect(getGithubAuthUrl(projectId));
};

export const GithubCallbackController = async (req, res) => {
    const clientUrl = process.env.NODE_ENV === "production" ? process.env.PRODUCTION_CLIENT_URL : process.env.LOCAL_CLIENT_URL;
    try {
        const { code, state: projectId } = req.query;
        const accessToken = await exchangeCodeForToken(code);
        await Project.findByIdAndUpdate(projectId, {
            $set: { "integrations.github.connected": true, "integrations.github.accessToken": accessToken },
        });
        return res.redirect(`${clientUrl}/dashboard/${projectId}/settings?github=connected`);
    } catch (error) {
        console.warn(`[GitHub] callback failed: ${error.message}`);
        return res.redirect(`${clientUrl}/dashboard/${req.query.state}/settings?github=failed`);
    }
};

export const ListReposController = async (req, res) => {
    try {
        const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
        if (!project?.integrations?.github?.accessToken) return res.status(400).json({ message: "GitHub not connected.", success: false });
        const repos = await listUserRepos(project.integrations.github.accessToken);
        return res.status(200).json({ status: "success", repos });
    } catch (error) {
        return res.status(500).json({ message: `Failed to list repos: ${error.message}`, success: false });
    }
};

export const SelectRepoController = async (req, res) => {
    try {
        const { repoFullName, defaultBranch } = req.body;
        const project = await Project.findOneAndUpdate(
            { _id: req.params.id, owner: req.user._id },
            { $set: { "integrations.github.repoFullName": repoFullName, "integrations.github.defaultBranch": defaultBranch || "main" } },
            { new: true }
        );
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });
        return res.status(200).json({ status: "success", repoFullName: project.integrations.github.repoFullName });
    } catch (error) {
        return res.status(500).json({ message: `Failed to select repo: ${error.message}`, success: false });
    }
};