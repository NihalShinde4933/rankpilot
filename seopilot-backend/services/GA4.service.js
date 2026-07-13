import { google } from "googleapis";

// Reuse the same credential-decoding logic as GSC — duplicated here for
// module independence; both point at the same GOOGLE_SERVICE_ACCOUNT_JSON.
let _authClient = null;
const getAuthClient = () => {
    if (_authClient) return _authClient;
    const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
    if (!raw) return null;
    const credentials = JSON.parse(Buffer.from(raw, "base64").toString("utf-8"));
    _authClient = new google.auth.GoogleAuth({
        credentials,
        scopes: ["https://www.googleapis.com/auth/analytics.readonly"],
    });
    return _authClient;
};

/** @verifyGa4Access — confirms the service account can read this property. */
export const verifyGa4Access = async (propertyId) => {
    const auth = getAuthClient();
    if (!auth) return false;
    try {
        const client = await auth.getClient();
        const token = await client.getAccessToken();
        const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token.token}`, "Content-Type": "application/json" },
            body: JSON.stringify({
                dateRanges: [{ startDate: "7daysAgo", endDate: "today" }],
                dimensions: [{ name: "date" }],
                metrics: [{ name: "sessions" }],
                limit: 1,
            }),
        });
        return res.ok;
    } catch (err) {
        console.warn(`[GA4] verifyGa4Access failed: ${err.message}`);
        return false;
    }
};

/**
 * @getChannelBreakdown
 * Real session counts grouped by default channel grouping (Organic Search,
 * Direct, Referral, Organic Social, Paid Search, etc.) — replaces the
 * simulated `traffic.sources` block.
 */
export const getChannelBreakdown = async (propertyId, days = 30) => {
    const auth = getAuthClient();
    if (!auth) return null;
    try {
        const client = await auth.getClient();
        const token = await client.getAccessToken();
        const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token.token}`, "Content-Type": "application/json" },
            body: JSON.stringify({
                dateRanges: [{ startDate: `${days}daysAgo`, endDate: "today" }],
                dimensions: [{ name: "sessionDefaultChannelGroup" }],
                metrics: [{ name: "sessions" }],
            }),
        });
        if (!res.ok) {
            console.warn(`[GA4] getChannelBreakdown non-OK: ${res.status}`);
            return null;
        }
        const data = await res.json();
        const rows = data.rows ?? [];
        return rows.map((r) => ({
            channel: r.dimensionValues[0].value,
            sessions: +r.metricValues[0].value,
        }));
    } catch (err) {
        console.warn(`[GA4] getChannelBreakdown failed: ${err.message}`);
        return null;
    }
};

/** @getDeviceBreakdown — sessions by device category (mobile/desktop/tablet), real GA4 data. */
export const getDeviceBreakdown = async (propertyId, days = 30) => {
    const auth = getAuthClient();
    if (!auth) return null;
    try {
        const client = await auth.getClient();
        const token = await client.getAccessToken();
        const res = await fetch(`https://analyticsdata.googleapis.com/v1beta/properties/${propertyId}:runReport`, {
            method: "POST",
            headers: { Authorization: `Bearer ${token.token}`, "Content-Type": "application/json" },
            body: JSON.stringify({
                dateRanges: [{ startDate: `${days}daysAgo`, endDate: "today" }],
                dimensions: [{ name: "deviceCategory" }],
                metrics: [{ name: "sessions" }],
            }),
        });
        if (!res.ok) return null;
        const data = await res.json();
        const rows = data.rows ?? [];
        return rows.map((r) => ({ device: r.dimensionValues[0].value, sessions: +r.metricValues[0].value }));
    } catch (err) {
        console.warn(`[GA4] getDeviceBreakdown failed: ${err.message}`);
        return null;
    }
};