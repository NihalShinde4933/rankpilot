import Project from "../models/Project.models.js";
import { getServiceAccountEmail, verifyGscAccess } from "../services/GSC.service.js";

export const GetGscInfoController = (req, res) => {
    const email = getServiceAccountEmail();
    return res.status(200).json({ status: "success", serviceAccountEmail: email });
};

export const VerifyGscAccessController = async (req, res) => {
    try {
        const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        const hasAccess = await verifyGscAccess(project.liveUrl);
        await Project.findByIdAndUpdate(project._id, { $set: { "integrations.gsc.connected": hasAccess } });

        return res.status(200).json({ status: "success", connected: hasAccess });
    } catch (error) {
        return res.status(500).json({ message: `Verification failed: ${error.message}`, success: false });
    }
};