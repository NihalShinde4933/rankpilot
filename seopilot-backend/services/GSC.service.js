import { google } from "googleapis";

let _authClient = null;
let _credentials = null;

/** Decodes the base64-encoded service account JSON from env, cached after first read. */
const getCredentials = () => {
    if (_credentials) return _credentials;
    const raw = process.env.GOOGLE_SERVICE_ACCOUNT_JSON;
    if (!raw) return null;
    try {
        const decoded = Buffer.from(raw, "base64").toString("utf-8");
        _credentials = JSON.parse(decoded);
        return _credentials;
    } catch (err) {
        console.warn(`[GSC] Failed to decode/parse GOOGLE_SERVICE_ACCOUNT_JSON: ${err.message}`);
        return null;
    }
};

/** Lazily builds and caches the service-account JWT auth client. */
const getAuthClient = () => {
    if (_authClient) return _authClient;
    const credentials = getCredentials();
    if (!credentials) {
        console.warn("[GSC] GOOGLE_SERVICE_ACCOUNT_JSON not configured.");
        return null;
    }
    // _authClient = new google.auth.GoogleAuth({
    //     credentials,
    //     scopes: ["https://www.googleapis.com/auth/webmasters.readonly"],
    // });
    _authClient = new google.auth.GoogleAuth({
        credentials,
        scopes: [
            "https://www.googleapis.com/auth/webmasters.readonly",
            "https://www.googleapis.com/auth/analytics.readonly",
        ],
    });
    return _authClient;
};

/** The email the client/agency needs to add as a Search Console user. */
export const getServiceAccountEmail = () => {
    const credentials = getCredentials();
    return credentials?.client_email ?? null;
};

/**
 * @verifyGscAccess
 * Checks whether the service account currently has access to a given site.
 */
export const verifyGscAccess = async (liveUrl) => {
    const auth = getAuthClient();
    if (!auth) return false;
    try {
        const client = await auth.getClient();
        const searchconsole = google.searchconsole({ version: "v1", auth: client });
        const res = await searchconsole.sites.list();
        const sites = res.data.siteEntry ?? [];
        const target = liveUrl.replace(/\/$/, "");
        return sites.some((s) => s.siteUrl?.replace(/\/$/, "") === target || s.siteUrl === `sc-domain:${new URL(liveUrl).hostname}`);
    } catch (err) {
        console.warn(`[GSC] verifyGscAccess failed: ${err.message}`);
        return false;
    }
};

/**
 * @getSearchAnalytics
 * Real clicks/impressions/CTR/position for the last N days.
 */
export const getSearchAnalytics = async (liveUrl, days = 30) => {
    const auth = getAuthClient();
    if (!auth) return null;
    try {
        const client = await auth.getClient();
        const searchconsole = google.searchconsole({ version: "v1", auth: client });

        const endDate = new Date();
        const startDate = new Date(endDate.getTime() - days * 86_400_000);
        const fmt = (d) => d.toISOString().split("T")[0];

        const res = await searchconsole.searchanalytics.query({
            siteUrl: liveUrl,
            requestBody: {
                startDate: fmt(startDate),
                endDate: fmt(endDate),
                dimensions: ["date"],
                rowLimit: days,
            },
        });

        const rows = res.data.rows ?? [];
        return rows.map((r) => ({
            date: r.keys[0],
            traffic: r.clicks,
            impressions: r.impressions,
            ctr: +(r.ctr * 100).toFixed(2),
            position: +r.position.toFixed(1),
        }));
    } catch (err) {
        console.warn(`[GSC] searchanalytics query failed: ${err.message}`);
        return null;
    }
};

/**
 * @getSearchAnalyticsByDimension
 * Same as getSearchAnalytics but grouped by a chosen dimension instead of
 * date — used for device breakdown, top queries, top pages.
 */
export const getSearchAnalyticsByDimension = async (liveUrl, dimension, days = 30, rowLimit = 20) => {
    const auth = getAuthClient();
    if (!auth) return null;
    try {
        const client = await auth.getClient();
        const searchconsole = google.searchconsole({ version: "v1", auth: client });

        const endDate = new Date();
        const startDate = new Date(endDate.getTime() - days * 86_400_000);
        const fmt = (d) => d.toISOString().split("T")[0];

        const res = await searchconsole.searchanalytics.query({
            siteUrl: liveUrl,
            requestBody: {
                startDate: fmt(startDate),
                endDate: fmt(endDate),
                dimensions: [dimension], // 'device' | 'query' | 'page' | 'country'
                rowLimit,
            },
        });

        const rows = res.data.rows ?? [];
        return rows.map((r) => ({
            key: r.keys[0],
            clicks: r.clicks,
            impressions: r.impressions,
            ctr: +(r.ctr * 100).toFixed(2),
            position: +r.position.toFixed(1),
        }));
    } catch (err) {
        console.warn(`[GSC] getSearchAnalyticsByDimension(${dimension}) failed: ${err.message}`);
        return null;
    }
};