import './config/Env.config.js'

import express from 'express'
import cors from 'cors'

import mongoose from 'mongoose'
import cookieParser from 'cookie-parser'

import AuthRouter from './routes/Auth.routes.js';
import ProjectRouter from './routes/Project.routes.js';
import NotificationRouter from './routes/Notification.routes.js';
import GeoRouter from "./routes/Geo.routes.js";
import RecommendationRouter from './routes/Recommendation.routes.js';
import GscRouter from "./routes/GSC.routes.js";
import GitHubIntegrationRouter from "./routes/GithubIntegrations.routes.js";

import passport from './config/Passport.config.js';
import { startScheduler } from './config/Scheduler.config.js';

const app=express();
const PORT=process.env.PORT;

app.use(cors({
    origin: process.env.NODE_ENV === 'production' ? process.env.PRODUCTION_CLIENT_URL : process.env.LOCAL_CLIENT_URL,
    credentials: true,
}));

app.use(express.json());
app.use(cookieParser());

const isProduction=process.env.NODE_ENV==='production';
const targetMongoUrl=isProduction?process.env.PRODUCTION_URL:process.env.DEVELOPMENT_URL;

/**
 * @ConnectDatabase
 * Connectig to database
 */

const connectDb=async ()=>{
    try{
        const conn=await mongoose.connect(targetMongoUrl);
        console.log(`📡 MongoDB Cluster Linked: ${conn.connection.host}`);
    }catch(error){
        console.error(`❌ Error while connecting DB: ${error}`);
        process.exit(1);
    }
};


/**
 * @RouteManagement
 * All routes are are here
 */

app.get('/api/test-health', (req, res)=>{
    res.status(200).json({
        status: 'online',
        message: 'RankPilot.ai Node/Express Gateway operating within parameters.'
    })
});

app.use(passport.initialize());
app.use('/api/auth', AuthRouter);
app.use('/api/projects', ProjectRouter);
app.use('/api/notifications', NotificationRouter);
app.use('/api/geo', GeoRouter);
app.use('/api/recommendations', RecommendationRouter);
app.use('/api/gsc', GscRouter);
app.use('/api/github-integration', GitHubIntegrationRouter);


/**
 * @LaunchServer
 * Server runs here
 */
app.listen(PORT, async () => {
    await connectDb();
    startScheduler();
    console.log(`🚀 Gateway Server deployed active on port ${PORT}`);
    console.log('[DataForSEO] configured:', !!process.env.DATAFORSEO_LOGIN, !!process.env.DATAFORSEO_PASSWORD);
});