import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as GitHubStrategy } from 'passport-github2';
import User from '../models/User.models.js';

passport.use(
    new GoogleStrategy(
        {
            clientID: process.env.GOOGLE_CLIENT_ID,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET,
            callbackURL: `${process.env.NODE_ENV==='production'?process.env.PRODUCTION_SERVER_URL:process.env.LOCAL_SERVER_URL}/api/auth/google/callback`,
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                const email = profile.emails?.[0]?.value;
                if (!email) return done(new Error('No email returned from Google.'), null);

                let user = await User.findOne({ email });

                if (user) {
                    // Existing user — link the provider if not already linked
                    if (user.authProvider === 'local') {
                        // Leave as-is, just let them in; or you could block this case
                        // depending on your product decision around account linking
                    }
                    return done(null, user);
                }

                user = await User.create({
                    email,
                    fullName: profile.displayName,
                    authProvider: 'google',
                    providerId: profile.id,
                    isOtpUser: false,
                    isVerified: true, // OAuth emails are pre-verified by the provider
                });

                return done(null, user);
            } catch (err) {
                return done(err, null);
            }
        }
    )
);

passport.use(
    new GitHubStrategy(
        {
            clientID: process.env.GITHUB_CLIENT_ID,
            clientSecret: process.env.GITHUB_CLIENT_SECRET,
            callbackURL: `${process.env.NODE_ENV==='production'?process.env.PRODUCTION_SERVER_URL:process.env.LOCAL_SERVER_URL}/api/auth/github/callback`,
        },
        async (accessToken, refreshToken, profile, done) => {
            try {
                // GitHub may not return a public email — fall back to a synthetic one if needed
                const email =
                    profile.emails?.[0]?.value || `${profile.username}@users.noreply.github.com`;

                let user = await User.findOne({ email });

                if (user) {
                    return done(null, user);
                }

                user = await User.create({
                    email,
                    fullName: profile.displayName || profile.username,
                    authProvider: 'github',
                    providerId: profile.id,
                    isOtpUser: false,
                    isVerified: true,
                });

                return done(null, user);
            } catch (err) {
                return done(err, null);
            }
        }
    )
);

export default passport;