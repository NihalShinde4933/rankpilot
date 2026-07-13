import Project from "../models/Project.models.js";
import Audit from "../models/Audit.model.js";
import { getSearchAnalytics, getSearchAnalyticsByDimension } from "../services/GSC.service.js";
import { getChannelBreakdown, getDeviceBreakdown } from "../services/GA4.service.js";

export const GetTrafficAnalysisController = async (req, res) => {
    try {
        const project = await Project.findOne({ _id: req.params.id, owner: req.user._id });
        if (!project) return res.status(404).json({ message: "Project not found.", success: false });

        const gscConnected = !!project.integrations?.gsc?.connected;
        const ga4Connected = !!project.integrations?.ga4?.connected;
        const latestAudit = await Audit.findOne({ project: project._id }).sort({ createdAt: -1 });

        let trend = null, devices = null, topQueries = null, topPages = null;
        if (gscConnected) {
            [trend, topQueries, topPages] = await Promise.all([
                getSearchAnalytics(project.liveUrl, 30),
                getSearchAnalyticsByDimension(project.liveUrl, "query", 30, 15),
                getSearchAnalyticsByDimension(project.liveUrl, "page", 30, 15),
            ]);
        }

        // Prefer real GA4 device data when connected; fall back to GSC's device
        // dimension (search-only, but still real) if only GSC is connected.
        if (ga4Connected) {
            devices = await getDeviceBreakdown(project.integrations.ga4.propertyId, 30);
        } else if (gscConnected) {
            devices = await getSearchAnalyticsByDimension(project.liveUrl, "device", 30, 10);
        }

        // Channel/source breakdown — real GA4 when connected, else simulated fallback (labeled).
        let channels = null;
        if (ga4Connected) {
            const channelData = await getChannelBreakdown(project.integrations.ga4.propertyId, 30);
            channels = channelData ? { sources: channelData, estimated: false } : null;
        } else if (latestAudit) {
            channels = { sources: latestAudit.traffic.sources, estimated: true };
        }

        return res.status(200).json({
            status: "success",
            gscConnected,
            ga4Connected,
            trend,
            devices,
            topQueries,
            topPages,
            channels,
        });
    } catch (error) {
        return res.status(500).json({ message: `Failed to load traffic analysis: ${error.message}`, success: false });
    }
};