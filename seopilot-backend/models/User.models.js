import mongoose from "mongoose";

const UserSchema = new mongoose.Schema({
    /**
     * @CommonForAll
     */
    accountType: {
        type: String,
        enum: ['individual', 'organisation', 'agency'],
        default: 'individual'
    },
    email: {
        type: String,
        lowercase: true,
        unique: true,
        required: [true, "Email is required"]
    },
    passwordHash: {
        type: String,
        required: function() {
            return this.authProvider === 'local' && !this.isOtpUser;
        }
    },
    isVerified: {
        type: Boolean,
        default: false
    },

    /**
     * @IndividualUser
     */
    fullName: {
        type: String,
        trim: true
    },

    /**
     * @OrganisationUserAndAgencyUser
     */
    companyName: { type: String, trim: true },
    companySize: { type: String },
    agencyName: { type: String, trim: true },
    estimatedClients: { type: String },
    whitelabelDomain: { type: String, trim: true },

    /**
     * @AuthProvider
     * OAuth Management Tracks
     */
    authProvider: {
        type: String,
        enum: ['local', 'google', 'github'],
        default: 'local'
    },
    isOtpUser: {
        type: Boolean,
        required: true,
        default: false
    },
    providerId: { type: String }, // Unique structural numerical index sent back by Google/GitHub

    /**
     * @OTP
     * One-Time Passcode (OTP) Engine Data Blocks
     */
    otpCode: { type: String },
    otpExpiresAt: { type: Date },

    /**
     * @VerificationLinkEngine
     * Verification Link Token Data Blocks
     */
    verificationToken:{
        type:String,
        trim:true
    },
    verificationTokenExpiresAt:{
        type:Date
    },

      /**
     * @PasswordResetEngine
     * One-Time Passcode (OTP) Data Blocks for Forgot/Reset Password flow
     */
    resetPasswordOtp: {
        type: String
    },
    resetPasswordOtpExpiresAt: {
        type: Date
    },

}, { 
    timestamps: true
});

const User = mongoose.model('User', UserSchema);
export default User;