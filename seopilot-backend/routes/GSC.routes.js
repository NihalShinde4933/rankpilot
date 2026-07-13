import { Router } from "express";
import { GetGscInfoController, VerifyGscAccessController } from "../controllers/GSC.controllers.js";
import { ProtectRoute } from "../middleware/Auth.middleware.js";

const GscRouter = Router();
GscRouter.get("/info", GetGscInfoController); // returns the service account email to show the user — no auth needed, it's not sensitive
GscRouter.post("/:id/verify", ProtectRoute, VerifyGscAccessController);

export default GscRouter;