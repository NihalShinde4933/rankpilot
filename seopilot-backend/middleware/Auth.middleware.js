import jwt from 'jsonwebtoken';
import User from '../models/User.models.js';

/**
 * @ProtectRoute
 * Route guard middleware that ensures incoming requests hold a valid, active session token
 */
export const ProtectRoute = async (req, res, next) => {
    try {
        const token = req.cookies?.session_token;

        if (!token) {
            return res.status(401).json({ message: "Not authorized. Session token missing." });
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);

        req.user = await User.findById(decoded.id).select('-passwordHash');

        if (!req.user) {
            return res.status(401).json({ message: "User session context no longer exists." });
        }

        if (!req.user.isVerified) {
            return res.status(403).json({ message: "Account not verified." });
        }

        next();
    } catch (error) {
        return res.status(401).json({ message: "Session expired or invalid credential footprint.", authorised: false });
    }
};