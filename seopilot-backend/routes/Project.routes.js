import { Router } from "express";

import {
    CreateProjectController,
    GetProjectsController,
    GetProjectByIdController,
    UpdateProjectController,
    DeleteProjectController
} from '../controllers/Project.controllers.js';

import { GetControlHubController } from "../controllers/ControlHub.controllers.js";
import { GetCompetitorAnalysisController } from "../controllers/CompetitorAnalysis.controllers.js";

import { GetContentIdeasController, GenerateBriefController, GetPageOptimizerController } from "../controllers/ContentOptimization.controllers.js";

import { ListRecommendationsController } from "../controllers/Recommendation.controllers.js";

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
import {
    GetSettingsController,
    UpdateSettingsController,
} from '../controllers/Settings.controllers.js';

import { AddCompetitorController, RemoveCompetitorController } from "../controllers/Competitor.controllers.js";


import { SetGa4PropertyController, VerifyGa4AccessController } from "../controllers/GA4.controllers.js";

import { GetTrafficAnalysisController } from "../controllers/TrafficAnalysis.controllers.js";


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
 * @ControlHub
 * The Control Hub is a dashboard of key metrics and insights for a project.
 * It is cached in Redis for performance, but falls back to Mongo if the cache is empty.
 * The cache is refreshed daily by a cron job, and can be refreshed on-demand by running an audit.
 * The cache is scoped by project + country + language, so that different locales can have different data.
 */
ProjectRouter.get('/:id/control-hub', GetControlHubController);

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
ProjectRouter.get('/:id/settings', GetSettingsController);
ProjectRouter.patch('/:id/settings', UpdateSettingsController);

ProjectRouter.get('/:id', GetProjectByIdController);
ProjectRouter.patch('/:id', UpdateProjectController);
ProjectRouter.delete('/:id', DeleteProjectController);

/**
 * @Competitors
 */
ProjectRouter.post('/:id/competitors', AddCompetitorController);
ProjectRouter.delete('/:id/competitors/:domain', RemoveCompetitorController);
ProjectRouter.get('/:id/competitor-analysis', GetCompetitorAnalysisController);

/**
 * @KeywordsAndContentOptimization
 */
ProjectRouter.get('/:id/content-ideas', GetContentIdeasController);
ProjectRouter.post('/:id/content-brief', GenerateBriefController);
ProjectRouter.get('/:id/page-optimizer', GetPageOptimizerController);

/**
 * @Recommendations
 */
ProjectRouter.get('/:id/recommendations', ListRecommendationsController);

/**
 * @Integrations
 */
ProjectRouter.post('/:id/ga4/property', SetGa4PropertyController);
ProjectRouter.post('/:id/ga4/verify', VerifyGa4AccessController);

/**
 * @TrafficAnalysis
 */
ProjectRouter.get('/:id/traffic-analysis', GetTrafficAnalysisController);

export default ProjectRouter;
