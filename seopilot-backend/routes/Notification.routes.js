import { Router } from "express";
import Notification from "../models/Notification.models.js";
import { ProtectRoute } from "../middleware/Auth.middleware.js";

const NotificationRouter = Router();
NotificationRouter.use(ProtectRoute);

/**
 * @GET /api/notifications
 * Aggregate feed across all of the user's projects (for the bell/inbox page).
 */
NotificationRouter.get('/', async (req, res) => {
    try {
        const notifications = await Notification.find({ owner: req.user._id })
            .sort({ createdAt: -1 })
            .limit(100)
            .populate('project', 'name image')
            .lean();
        const unread = notifications.filter((n) => !n.read).length;
        return res.status(200).json({ status: 'success', notifications, unread });
    } catch (error) {
        return res.status(500).json({ message: `Failed to load notifications: ${error.message}`, success: false });
    }
});

/**
 * @PATCH /api/notifications/:nid/read  — mark one read
 * @PATCH /api/notifications/read-all    — mark all read
 */
NotificationRouter.patch('/read-all', async (req, res) => {
    try {
        await Notification.updateMany({ owner: req.user._id, read: false }, { $set: { read: true } });
        return res.status(200).json({ status: 'success' });
    } catch (error) {
        return res.status(500).json({ message: `Failed: ${error.message}`, success: false });
    }
});

NotificationRouter.patch('/:nid/read', async (req, res) => {
    try {
        const notification = await Notification.findOneAndUpdate(
            { _id: req.params.nid, owner: req.user._id },
            { $set: { read: true } },
            { new: true }
        );
        if (!notification) return res.status(404).json({ message: "Notification not found.", success: false });
        return res.status(200).json({ status: 'success', notification });
    } catch (error) {
        return res.status(500).json({ message: `Failed: ${error.message}`, success: false });
    }
});

export default NotificationRouter;
