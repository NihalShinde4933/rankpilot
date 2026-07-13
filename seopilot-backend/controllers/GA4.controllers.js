import Project from "../models/Project.models.js";
import { verifyGa4Access } from "../services/GA4.service.js";

export const SetGa4PropertyController = async (req, res) => {
    try {
        const { propertyId } = req.body;
        if (!propertyId) return res.status(400).json({ message: "propertyId is required.", success: false });

        const project = await Project.findOneAndUpdate(
            { _id: req.params.id, owner: req.user._id },
            { $set: { "integrations.ga4.propertyId": propertyId } },
            { new: true }
        );
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });
        return res.status(200).json({ status: "success", propertyId: project.integrations.ga4.propertyId });
    } catch (error) {
        return res.status(500).json({ message: `Failed to set property: ${error.message}`, success: false });
    }
};

export const VerifyGa4AccessController = async (req, res) => {
    try {
        const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });
        if (!project.integrations?.ga4?.propertyId) return res.status(400).json({ message: "Set a GA4 Property ID first.", success: false });

        const hasAccess = await verifyGa4Access(project.integrations.ga4.propertyId);
        await Project.findByIdAndUpdate(project._id, { $set: { "integrations.ga4.connected": hasAccess } });

        return res.status(200).json({ status: "success", connected: hasAccess });
    } catch (error) {
        return res.status(500).json({ message: `Verification failed: ${error.message}`, success: false });
    }
};