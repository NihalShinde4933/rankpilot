import axios from "axios";

const gh = (accessToken) => axios.create({
    baseURL: "https://api.github.com",
    headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.github+json" },
});

/** @getFileContent — fetches a file's current content + SHA (needed for commits) from the default branch. */
export const getFileContent = async (accessToken, repoFullName, path, branch = "main") => {
    const client = gh(accessToken);
    const res = await client.get(`/repos/${repoFullName}/contents/${path}`, { params: { ref: branch } });
    const content = Buffer.from(res.data.content, "base64").toString("utf-8");
    return { content, sha: res.data.sha };
};

/** @createBranch — branches off the default branch's current HEAD commit. */
export const createBranch = async (accessToken, repoFullName, baseBranch, newBranch) => {
    const client = gh(accessToken);
    const baseRef = await client.get(`/repos/${repoFullName}/git/ref/heads/${baseBranch}`);
    const baseSha = baseRef.data.object.sha;
    await client.post(`/repos/${repoFullName}/git/refs`, { ref: `refs/heads/${newBranch}`, sha: baseSha });
    return newBranch;
};

/** @commitFile — commits new content to a file on a given branch. */
export const commitFile = async (accessToken, repoFullName, path, newContent, sha, branch, message) => {
    const client = gh(accessToken);
    await client.put(`/repos/${repoFullName}/contents/${path}`, {
        message,
        content: Buffer.from(newContent, "utf-8").toString("base64"),
        sha,
        branch,
    });
};

/** @openPullRequest — opens a PR from `branch` into `baseBranch`. */
export const openPullRequest = async (accessToken, repoFullName, branch, baseBranch, title, body) => {
    const client = gh(accessToken);
    const res = await client.post(`/repos/${repoFullName}/pulls`, { title, body, head: branch, base: baseBranch });
    return { url: res.data.html_url, number: res.data.number };
};