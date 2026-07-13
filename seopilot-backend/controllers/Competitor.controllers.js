import Project from "../models/Project.models.js";

const domainOf = (url) => {
    try { return new URL(url.startsWith("http") ? url : `https://${url}`).hostname.replace(/^www\./, ""); }
    catch { return String(url || "").replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0]; }
};

/** @AddCompetitorController — POST /projects/:id/competitors */
export const AddCompetitorController = async (req, res) => {
    try {
        const { domain } = req.body;
        if (!domain) return res.status(400).json({ message: "domain is required.", success: false });

        const cleanDomain = domainOf(domain);
        const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        const exists = project.competitors.some((c) => c.domain === cleanDomain);
        if (exists) return res.status(409).json({ message: "Competitor already tracked.", success: false });
        if (project.competitors.length >= 5) return res.status(400).json({ message: "Max 5 competitors per project.", success: false });

        project.competitors.push({ domain: cleanDomain });
        await project.save();

        return res.status(201).json({ status: "success", competitors: project.competitors });
    } catch (error) {
        return res.status(500).json({ message: `Failed to add competitor: ${error.message}`, success: false });
    }
};

/** @RemoveCompetitorController — DELETE /projects/:id/competitors/:domain */
export const RemoveCompetitorController = async (req, res) => {
    try {
        const project = await Project.findOneAndUpdate(
            { _id: req.params.id, owner: req.user._id },
            { $pull: { competitors: { domain: req.params.domain } } },
            { new: true }
        );
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });
        return res.status(200).json({ status: "success", competitors: project.competitors });
    } catch (error) {
        return res.status(500).json({ message: `Failed to remove competitor: ${error.message}`, success: false });
    }
};
