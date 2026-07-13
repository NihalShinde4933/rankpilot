import { Router } from "express";
import { ConnectGithubController, GithubCallbackController, ListReposController, SelectRepoController } from "../controllers/GithubIntegrations.controllers.js";
import { ProtectRoute } from "../middleware/Auth.middleware.js";

const GitHubIntegrationRouter = Router();
GitHubIntegrationRouter.get("/connect", ProtectRoute, ConnectGithubController);
GitHubIntegrationRouter.get("/callback", GithubCallbackController); // no ProtectRoute — GitHub redirects here directly
GitHubIntegrationRouter.get("/:id/repos", ProtectRoute, ListReposController);
GitHubIntegrationRouter.post("/:id/select-repo", ProtectRoute, SelectRepoController);

export default GitHubIntegrationRouter;