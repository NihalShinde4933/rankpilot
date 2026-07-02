import User from "../models/User.models.js";
import bcrypt from 'bcryptjs';
import { LinkTokenGenerator, OTPGenerator } from "../utils/SecureGenerate.utils.js";
import { GenerateSessionToken } from "../utils/SessionToken.utils.js";

/**
 * @RegistrationController
 * @param {*} req 
 * @param {AuthorizationToken} res 
 * @returns 
 */
export const RegisterController = async (req, res) => {
    try {
        const { orgType, fullName, orgName, orgSize, agencyName, estimatedClients, whitelabelDomain, isOtpUser, email, passwordHash } = req.body;

        if (!orgType || !email || !passwordHash) {
            return res.status(403).json({
                message: "Unauthorised access!",
                authorised: false
            });
        }

        const user = await User.findOne({ email });
        if (user) return res.status(400).json({ message: 'An account with this email credentials profile already exists.', authorised: false });

        const expirationTime = new Date();
        let token = undefined;
        let otp = undefined;

        if (!isOtpUser) {
            token = LinkTokenGenerator();
            expirationTime.setMinutes(expirationTime.getMinutes() + 10);
        } else {
            otp = OTPGenerator();
            expirationTime.setMinutes(expirationTime.getMinutes() + 10);
        }

        const passwordHashActual = await bcrypt.hash(passwordHash, 10);

        const newUser = new User({
            email: email,
            passwordHash: passwordHashActual,
            accountType: orgType,
            fullName: fullName,
            companyName: orgName,
            companySize: orgSize,
            agencyName: agencyName,
            estimatedClients: estimatedClients,
            whitelabelDomain: whitelabelDomain,
            isOtpUser: isOtpUser,
            verificationToken: token,
            verificationTokenExpiresAt: !isOtpUser ? expirationTime : undefined,
            otpCode: otp,
            otpExpiresAt: isOtpUser ? expirationTime : undefined,
            isVerified: false
        });

        await newUser.save();

        //Check string validity cleanly since token is now undefined/null by default
        if (token) {
            const verificationLink = `${process.env.NODE_ENV === 'development' ? 'http://localhost:3000' : ''}/verify-result?token=${token}`;
            console.log(`✉️ Send Email to ${email} with Link: ${verificationLink}`);
            // TODO: Pass 'verificationLink' into your Nodemailer / SendGrid delivery pipeline here
        } else {
            console.log(`Your OTP for the registration is this : ${otp}`);
        }

        return res.status(201).json({
            status: 'success',
            message: 'User registered successfully. Verification email dispatched.',
            authorised: true
        });
    } catch (error) {
        return res.status(500).json({ message: `Internal server pipeline leak: ${error.message}`, authorised: false });
    }
};



/**
 * @VerifyController
 * @param {*} req 
 * @param {Authorisation} res 
 * @returns 
 */
export const VerifyController = async (req, res) => {
    try {
        const { isToken, token, otp } = req.body;
        let user = undefined;

        if (isToken && !token) {
            return res.status(400).json({ message: "Verification token is missing." });
        } else if (isToken && token) {
            user = await User.findOne({
                verificationToken: token,
                verificationTokenExpiresAt: { $gt: new Date() }
            });
            if (!user) {
                return res.status(400).json({ message: "Verification link is invalid or has expired." });
            }
        } else {
            if (!otp) {
                return res.status(400).json({ message: "OTP code is missing." });
            }
            user = await User.findOne({
                otpCode: otp,
                otpExpiresAt: { $gt: new Date() }
            });
            if (!user) {
                return res.status(400).json({ message: "Invalid or expired OTP code." });
            }
        }

        user.isVerified = true;
        user.verificationToken = undefined;
        user.verificationTokenExpiresAt = undefined;
        user.otpCode = undefined;
        user.otpExpiresAt = undefined;
        await user.save();

        const tokenSession = GenerateSessionToken(user._id);

        res.cookie('session_token', tokenSession, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: '/',
        });

        return res.status(200).json({
            status: "success",
            message: "Identity verified successfully. Session active.",
            authorised: true,
            user: {
                id: user._id,
                email: user.email,
                accountType: user.accountType
            }
        });

    } catch (error) {
        return res.status(500).json({ message: `Verification failed: ${error.message}` });
    }
};

/**
 * @MeController
 * Returns the currently authenticated user based on the session cookie.
 * Frontend hits this on every page load to confirm session validity.
 */
export const MeController = async (req, res) => {
    // req.user is already populated by ProtectRoute
    return res.status(200).json({
        authorised: true,
        user: {
            id: req.user._id,
            email: req.user.email,
            accountType: req.user.accountType,
            fullName: req.user.fullName,
        },
    });
};

/**
 * @LoginController
 * Supports both password-based and OTP-based login
 */
export const LoginController = async (req, res) => {
    try {
        const { email, password, isOtpUser } = req.body;

        if (!email) {
            return res.status(400).json({ message: "Email is required." });
        }

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(401).json({ message: "Invalid email or password." });
        }

        if (!user.isVerified) {
            return res.status(403).json({ message: "Account not verified. Please verify your email first." });
        }

        if (!isOtpUser) {
            // Password-based login
            if (!password) {
                return res.status(400).json({ message: "Password is required." });
            }

            if (!password || !user.passwordHash) {
                return res.status(401).json({ message: "Invalid email or password." });
            }

            const isMatch = await bcrypt.compare(password, user.passwordHash);
            if (!isMatch) {
                return res.status(401).json({ message: "Invalid email or password." });
            }

            const tokenSession = GenerateSessionToken(user._id);

            res.cookie('session_token', tokenSession, {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                maxAge: 7 * 24 * 60 * 60 * 1000,
                path: '/',
            });

            return res.status(200).json({
                status: 'success',
                message: 'Logged in successfully.',
                authorised: true,
                user: { id: user._id, email: user.email, accountType: user.accountType },
            });
        } else {
            // OTP-based login — dispatch a fresh OTP, don't log in yet
            const otp = OTPGenerator();
            const expirationTime = new Date();
            expirationTime.setMinutes(expirationTime.getMinutes() + 10);

            user.otpCode = otp;
            user.otpExpiresAt = expirationTime;
            await user.save();

            console.log(`Your login OTP is: ${otp}`);
            // TODO: send via email provider

            return res.status(200).json({
                status: 'success',
                message: 'OTP dispatched to your email.',
                authorised: false, // not authenticated until OTP is verified
                requiresOtp: true,
            });
        }
    } catch (error) {
        return res.status(500).json({ message: `Login failed: ${error.message}` });
    }
};

/**
 * @LoginOtpVerifyController
 * Verifies the OTP sent during login and issues the session cookie
 */
export const LoginOtpVerifyController = async (req, res) => {
    try {
        const { email, otp } = req.body;

        if (!email || !otp) {
            return res.status(400).json({ message: "Email and OTP are required." });
        }

        const user = await User.findOne({
            email,
            otpCode: otp,
            otpExpiresAt: { $gt: new Date() },
        });

        if (!user) {
            return res.status(400).json({ message: "Invalid or expired OTP code." });
        }

        user.otpCode = undefined;
        user.otpExpiresAt = undefined;
        await user.save();

        const tokenSession = GenerateSessionToken(user._id);

        res.cookie('session_token', tokenSession, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: '/',
        });

        return res.status(200).json({
            status: 'success',
            message: 'Logged in successfully.',
            authorised: true,
            user: { id: user._id, email: user.email, accountType: user.accountType },
        });
    } catch (error) {
        return res.status(500).json({ message: `OTP verification failed: ${error.message}` });
    }
};

/**
 * @ForgotPasswordController
 * Always responds with a generic success message regardless of whether
 * the email exists, to avoid leaking which emails are registered.
 */
export const ForgotPasswordController = async (req, res) => {
    try {
        const { email } = req.body;
        if (!email) {
            return res.status(400).json({ message: "Email is required." });
        }

        const user = await User.findOne({ email });

        if (user) {
            const otp = OTPGenerator();
            const expirationTime = new Date();
            expirationTime.setMinutes(expirationTime.getMinutes() + 10);

            user.resetPasswordOtp = otp;
            user.resetPasswordOtpExpiresAt = expirationTime;
            await user.save();

            console.log(`Password reset OTP for ${email}: ${otp}`);
            // TODO: send via email provider
        }

        return res.status(200).json({
            status: 'success',
            message: 'If an account exists for that email, a reset code has been sent.',
        });
    } catch (error) {
        return res.status(500).json({ message: `Request failed: ${error.message}` });
    }
};

/**
 * @ResetPasswordController
 */
export const ResetPasswordController = async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;

        if (!email || !otp || !newPassword) {
            return res.status(400).json({ message: "Email, OTP, and new password are all required." });
        }

        const user = await User.findOne({
            email,
            resetPasswordOtp: otp,
            resetPasswordOtpExpiresAt: { $gt: new Date() },
        });

        if (!user) {
            return res.status(400).json({ message: "Invalid or expired reset code." });
        }

        const passwordHash = await bcrypt.hash(newPassword, 10);

        user.passwordHash = passwordHash;
        user.resetPasswordOtp = undefined;
        user.resetPasswordOtpExpiresAt = undefined;
        await user.save();

        return res.status(200).json({
            status: 'success',
            message: 'Password updated successfully. Please sign in.',
        });
    } catch (error) {
        return res.status(500).json({ message: `Reset failed: ${error.message}` });
    }
};


/**
 * @OAuthCallbackHandler
 * Shared logic for both Google and GitHub callbacks — issues the session cookie
 * and redirects back to the frontend.
 */
export const OAuthCallbackHandler = async (req, res) => {
    let url=process.env.NODE_ENV=='production'?process.env.PRODUCTION_CLIENT_URL:process.env.LOCAL_CLIENT_URL;
    try {
        const user = req.user; // populated by passport's strategy `done(null, user)`

        const tokenSession = GenerateSessionToken(user._id);

        res.cookie('session_token', tokenSession, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            maxAge: 7 * 24 * 60 * 60 * 1000,
            path: '/',
        });


        return res.redirect(`${url}/dashboard`);
    } catch (error) {
        return res.redirect(`${url}/login?error=oauth_failed`);
    }
};

/**
 * @LogoutController
 */
export const LogoutController = async (req, res) => {
    res.clearCookie('session_token', { path: '/' });
    return res.status(200).json({ status: 'success', message: 'Logged out.' });
};