// /**
//  * @DataForSEOClient
//  * Thin wrapper around DataForSEO's REST API. All endpoints use POST with an
//  * array-of-tasks body and Basic Auth. Centralizing this means every service
//  * (Labs, Backlinks, SERP, AI Optimization) shares auth, error handling, and
//  * cost logging in one place.
//  */

// const BASE_URL = "https://api.dataforseo.com/v3";
// const auth = Buffer.from(`${process.env.DATAFORSEO_LOGIN}:${process.env.DATAFORSEO_PASSWORD}`).toString("base64");

// /**
//  * @dfsPost
//  * @param {string} path   e.g. "/serp/google/organic/live/advanced"
//  * @param {object[]} tasks  array of task payload objects (DataForSEO's shape)
//  * @returns {object|null}  first task's `result` array, or null on failure
//  */
// // export const dfsPost = async (path, tasks) => {
// //     if (!process.env.DATAFORSEO_LOGIN || !process.env.DATAFORSEO_PASSWORD) {
// //         console.warn("[DataForSEO] Credentials not configured — skipping call.");
// //         return null;
// //     }
// //     try {
// //         const post_array = [];
// //         await post_array.push(tasks);

// //         console.log(`${process.env.DATAFORSEO_LOGIN} ${process.env.DATAFORSEO_PASSWORD}`);
// //         const res = await fetch(`${BASE_URL}${path}`, {

// //             method: "POST",
// //             auth: {
// //                 user: `${process.env.DATAFORSEO_LOGIN}`,
// //                 pass: `${process.env.DATAFORSEO_PASSWORD}`
// //             },
// //             // data: post_array, // -> newly added
// //             headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
// //             body: JSON.stringify(tasks),
// //         });
// //         const data = await res.json();
// //         console.log(`[DataForSEO] ${path} response:`, data);
// //         const task = data?.tasks?.[0];
// //         if (!task || task.status_code !== 20000) {
// //             console.warn(`[DataForSEO] ${path} task error: ${task?.status_message}`);
// //             return null;
// //         }
// //         return task.result ?? null;
// //     } catch (err) {
// //         console.warn(`[DataForSEO] ${path} failed: ${err.message}`);
// //         return null;
// //     }
// // };

// export const dfsPost = async (path, tasks) => {
//     if (!process.env.DATAFORSEO_LOGIN || !process.env.DATAFORSEO_PASSWORD) {
//         console.warn("[DataForSEO] Credentials not configured — skipping call.");
//         return null;
//     }
//     try {
//         const res = await fetch(`${BASE_URL}${path}`, {
//             method: "POST",
//             headers: { Authorization: `Basic ${auth}`, "Content-Type": "application/json" },
//             body: JSON.stringify(tasks),
//         });
//         const data = await res.json();
//         const task = data?.tasks?.[0];
//         if (!task || task.status_code !== 20000) {
//             console.warn(`[DataForSEO] ${path} task error: ${task?.status_message}`);
//             return null;
//         }
//         return task.result ?? null;
//     } catch (err) {
//         console.warn(`[DataForSEO] ${path} failed: ${err.message}`);
//         return null;
//     }
// };

// /**
//  * 
//  * @param {*} path 
//  * @param {*} body 
//  * @returns 
//  */
// /** GET-based call for simple list endpoints (locations, languages) — no task body. */
// export const dfsGet = async (path) => {
//     if (!process.env.DATAFORSEO_LOGIN || !process.env.DATAFORSEO_PASSWORD) return null;
//     try {
//         const res = await fetch(`${BASE_URL}${path}`, {
//             method: "GET",
//             headers: { Authorization: `Basic ${auth}` },
//         });
//         const data = await res.json();
//         const task = data?.tasks?.[0];
//         if (!task || task.status_code !== 20000) {
//             console.warn(`[DataForSEO] ${path} task error: ${task?.status_message}`);
//             return null;
//         }
//         return task.result ?? null;
//     } catch (err) {
//         console.warn(`[DataForSEO] ${path} failed: ${err.message}`);
//         return null;
//     }
// };

// /** GET-style endpoints (locations/languages) still use POST per their API, but with minimal body. */
// export const dfsGetList = async (path, body = [{}]) => dfsPost(path, body);

import axios from "axios";

/**
 * @DataForSEOClient
 * Axios-based wrapper matching DataForSEO's documented request shape exactly
 * (Basic Auth via `auth`, task array as `data`). Two helpers:
 *   - dfsPost: for `/live` action endpoints (backlinks/summary, labs, etc.)
 *   - dfsGet:  for simple list endpoints (locations, languages) that use
 *              GET with a body, per DataForSEO's own docs.
 */

const BASE_URL = "https://api.dataforseo.com/v3";

const client = axios.create({
    baseURL: BASE_URL,
    auth: {
        username: process.env.DATAFORSEO_LOGIN,
        password: process.env.DATAFORSEO_PASSWORD,
    },
    headers: { "content-type": "application/json" },
    timeout: 30_000,
});

const hasCreds = () => !!process.env.DATAFORSEO_LOGIN && !!process.env.DATAFORSEO_PASSWORD;

/**
 * @dfsPost — POST endpoints (e.g. /backlinks/summary/live, /dataforseo_labs/.../live)
 * @param {string} path
 * @param {object[]} tasks  array of task payload objects
 * @returns {object[]|null} first task's `result`, or null on failure
 */
export const dfsPost = async (path, tasks) => {
    if (!hasCreds()) {
        console.warn("[DataForSEO] Credentials not configured — skipping call.");
        return null;
    }
    try {
        const res = await client.post(path, tasks);
        const task = res.data?.tasks?.[0];
        if (!task || task.status_code !== 20000) {
            console.warn(`[DataForSEO] ${path} task error:`, task?.status_message ?? res.data);
            return null;
        }
        return task.result ?? null;
    } catch (err) {
        console.warn(`[DataForSEO] ${path} failed:`, err.response?.data ?? err.message);
        return null;
    }
};

/**
 * @dfsGet — GET endpoints (locations, languages) that still take a body,
 * per DataForSEO's documented `method: 'get', data: [...]` pattern.
 */
export const dfsGet = async (path, body = [{}]) => {
    if (!hasCreds()) {
        console.warn("[DataForSEO] Credentials not configured — skipping call.");
        return null;
    }
    try {
        const res = await client.request({ method: "get", url: path, data: body });
        const task = res.data?.tasks?.[0];
        if (!task || task.status_code !== 20000) {
            console.warn(`[DataForSEO] ${path} task error:`, task?.status_message ?? res.data);
            return null;
        }
        return task.result ?? null;
    } catch (err) {
        console.warn(`[DataForSEO] ${path} failed:`, err.response?.data ?? err.message);
        return null;
    }
};