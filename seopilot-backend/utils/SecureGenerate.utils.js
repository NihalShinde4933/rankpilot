import crypto from 'crypto'

/**
 * @OTPGenerator
 * Generates a cryptographically secure 6-digit numeric OTP string
 * @returns {string} 6-digit OTP code (e.g., "482019")
 */

export const OTPGenerator = () => {
    const otp = crypto.randomInt(100000, 1000000);
    return otp.toString();
}


/**
 * @LinkTokenGenerator
 * Generates a high-entropy hex token string for absolute security
 * @returns {string} 64-character hex token string
 */
export const LinkTokenGenerator = () => {
    return crypto.randomBytes(32).toString('hex');
};