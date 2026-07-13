import Router from "express";
import { GetGeoOptionsController } from "../controllers/Geo.controllers.js";
const GeoRouter = Router();



 // Router with GET '/' -> GetGeoOptionsController
GeoRouter.get("/", GetGeoOptionsController);

export default GeoRouter;