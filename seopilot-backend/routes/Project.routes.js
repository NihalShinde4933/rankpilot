import { Router } from "express";

import {
    CreateProjectController,
    GetProjectsController,
    GetProjectByIdController,
    UpdateProjectController,
    DeleteProjectController
} from '../controllers/Project.controllers.js';
import {
    RunAuditController,
    GetReportController,
    GetHistoryController,
    GetAuditsController,
    GetVersionsController,
    RollbackVersionController,
    GetNotificationsController,
    MarkNotificationReadController,
} from '../controllers/Report.controllers.js';
import { ProtectRoute } from "../middleware/Auth.middleware.js";
import { upload } from "../middleware/Upload.middleware.js";

const ProjectRouter = Router();

// Every project route requires an authenticated, verified session.
ProjectRouter.use(ProtectRoute);

/**
 * @Projects
 */
ProjectRouter.post('/', upload.single('image'), CreateProjectController);
ProjectRouter.get('/', GetProjectsController);

/**
 * @Reports  (declared before '/:id' so the segments aren't swallowed)
 */
ProjectRouter.post('/:id/audit', RunAuditController);
ProjectRouter.get('/:id/report', GetReportController);
ProjectRouter.get('/:id/history', GetHistoryController);
ProjectRouter.get('/:id/audits', GetAuditsController);
ProjectRouter.get('/:id/versions', GetVersionsController);
ProjectRouter.post('/:id/versions/:versionId/rollback', RollbackVersionController);
ProjectRouter.get('/:id/notifications', GetNotificationsController);
ProjectRouter.patch('/:id/notifications/:nid/read', MarkNotificationReadController);

ProjectRouter.get('/:id', GetProjectByIdController);
ProjectRouter.patch('/:id', UpdateProjectController);
ProjectRouter.delete('/:id', DeleteProjectController);

export default ProjectRouter;
