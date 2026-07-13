import axios from "axios";

const GITHUB_OAUTH_URL = "https://github.com/login/oauth/authorize";
const GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token";
const REDIRECT_URI = `${process.env.NODE_ENV === "production" ? process.env.PRODUCTION_SERVER_URL : process.env.LOCAL_SERVER_URL}/api/github-integration/callback`;

/** @getGithubAuthUrl — builds the consent URL; `state` carries the projectId through the redirect. */
export const getGithubAuthUrl = (projectId) => {
    const params = new URLSearchParams({
        client_id: process.env.GITHUB_CLIENT_ID_CODE_EDITOR,
        redirect_uri: REDIRECT_URI,
        scope: "repo", // full repo access — needed to read files + create branches/PRs
        state: projectId,
    });
    return `${GITHUB_OAUTH_URL}?${params.toString()}`;
};

/** @exchangeCodeForToken — swaps the OAuth code for an access token. */
export const exchangeCodeForToken = async (code) => {
    const res = await axios.post(GITHUB_TOKEN_URL, {
        client_id: process.env.GITHUB_CLIENT_ID_CODE_EDITOR,
        client_secret: process.env.GITHUB_CLIENT_SECRET_CODE_EDITOR,
        code,
    }, { headers: { Accept: "application/json" } });

    if (res.data.error) throw new Error(res.data.error_description || res.data.error);
    return res.data.access_token;
};

/** @listUserRepos — repos the connected token can access, for the repo-picker UI. */
export const listUserRepos = async (accessToken) => {
    const res = await axios.get("https://api.github.com/user/repos", {
        headers: { Authorization: `Bearer ${accessToken}`, Accept: "application/vnd.github+json" },
        params: { per_page: 100, sort: "updated" },
    });
    return res.data.map((r) => ({
        fullName: r.full_name,
        defaultBranch: r.default_branch,
        private: r.private,
    }));
};