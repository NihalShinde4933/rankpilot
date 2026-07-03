import cron from "node-cron";
import Project from "../models/Project.models.js";
import { runAudit } from "../services/Audit.service.js";

/**
 * @Scheduler
 * Periodically re-audits every active project so SEO health is tracked over
 * time without manual intervention, writing snapshots + notifications. SEO is
 * continuous — this is the "audit runs after a specific time and notifies the
 * maintainer" part of the pipeline.
 *
 * Controlled by env:
 *   AUDIT_SCHEDULER_ENABLED = 'true' to turn it on (default off)
 *   AUDIT_CRON              = cron expression (default every 12h)
 */
export const startScheduler = () => {
    if (process.env.AUDIT_SCHEDULER_ENABLED !== 'true') {
        console.log('🕒 Audit scheduler disabled (set AUDIT_SCHEDULER_ENABLED=true to enable).');
        return;
    }

    const expression = process.env.AUDIT_CRON || '0 */12 * * *';
    if (!cron.validate(expression)) {
        console.warn(`⚠️  Invalid AUDIT_CRON "${expression}" — scheduler not started.`);
        return;
    }

    cron.schedule(expression, async () => {
        const startedAt = new Date();
        console.log(`🔁 Scheduled audit sweep started at ${startedAt.toISOString()}`);
        try {
            const projects = await Project.find({ status: 'active' });
            // Throttle: run sequentially so we don't hammer PageSpeed / the LLM.
            for (const project of projects) {
                try {
                    await runAudit(project, 'scheduled');
                } catch (err) {
                    console.warn(`   ✗ audit failed for ${project.name}: ${err.message}`);
                }
            }
            console.log(`✅ Scheduled sweep audited ${projects.length} active project(s).`);
        } catch (err) {
            console.error(`❌ Scheduled sweep error: ${err.message}`);
        }
    });

    console.log(`🕒 Audit scheduler active (cron: "${expression}").`);
};
