import Router from 'express';
import { approveRecommendation, dismissRecommendation } from '../controllers/Recommendation.controllers.js';

const RecommendationRouter = Router();

RecommendationRouter.patch('/:id/approve', approveRecommendation);
RecommendationRouter.patch('/:id/dismiss', dismissRecommendation);


export default RecommendationRouter;
