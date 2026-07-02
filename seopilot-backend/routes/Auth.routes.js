import { Router } from "express";

import {
    RegisterController,
    VerifyController,
    MeController,
    LogoutController,
    LoginController,
    LoginOtpVerifyController,
    ForgotPasswordController,
    ResetPasswordController,
    OAuthCallbackHandler
} from '../controllers/Auth.controllers.js';
import { ProtectRoute } from "../middleware/Auth.middleware.js";
import passport from '../config/Passport.config.js';

const AuthRouter = Router();


/**
 * @Registration
 */
AuthRouter.post('/register', RegisterController);

/**
 * @VerifyEmail
 */

AuthRouter.post('/verify-email', VerifyController);

/**
 * @MeControllerForeridication
 */
AuthRouter.get('/me', ProtectRoute, MeController);


/**
 * @Login
 */
AuthRouter.post('/login', LoginController);
AuthRouter.post('/login/verify-otp', LoginOtpVerifyController);

/**
 * @ForgotPassword
 */
AuthRouter.post('/forgot-password', ForgotPasswordController);
AuthRouter.post('/reset-password', ResetPasswordController);


// Google OAuth
AuthRouter.get('/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }));
AuthRouter.get(
    '/google/callback',
    passport.authenticate('google', { session: false, failureRedirect: `${process.env.CLIENT_URL}/login?error=oauth_failed` }),
    OAuthCallbackHandler
);

// GitHub OAuth
AuthRouter.get('/github', passport.authenticate('github', { scope: ['user:email'], session: false }));
AuthRouter.get(
    '/github/callback',
    passport.authenticate('github', { session: false, failureRedirect: `${process.env.CLIENT_URL}/login?error=oauth_failed` }),
    OAuthCallbackHandler
);

/**
 * @Logoout
 */
AuthRouter.post('/logout', LogoutController);

export default AuthRouter; 