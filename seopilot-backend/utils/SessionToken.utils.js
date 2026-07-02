import jwt from 'jsonwebtoken';

/**
 * @GenerateSessionToken
 * Creates a signed JWT carrying the user's ID payload
 * @param {string} userId - The MongoDB document Object ID
 * @returns {string} Signed JWT asset string
 */
export const GenerateSessionToken=(userId)=>{
    return jwt.sign(
        {id:userId},
        process.env.JWT_SECRET_KEY,
        {expiresIn:'7d'}
    );
}