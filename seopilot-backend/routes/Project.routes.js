import { Router } from "express";

import {
    CreateProjectController,
    GetProjectsController,
    GetProjectByIdController,
    UpdateProjectController,
    DeleteProjectController
} from '../controllers/Project.controllers.js';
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
ProjectRouter.get('/:id', GetProjectByIdController);
ProjectRouter.patch('/:id', UpdateProjectController);
ProjectRouter.delete('/:id', DeleteProjectController);

export default ProjectRouter;
