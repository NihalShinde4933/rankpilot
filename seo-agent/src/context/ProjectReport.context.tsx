'use client';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getReport, runAudit as runAuditApi, type Audit } from '@/src/lib/seo';
import type { Project } from '@/src/lib/api';

interface ProjectReportState {
    projectId: string;
    project: Project | null;
    audit: Audit | null;
    loading: boolean;
    auditing: boolean;
    error: string | null;
    refresh: () => Promise<void>;
    runNow: () => Promise<void>;
}

const Ctx = createContext<ProjectReportState | undefined>(undefined);

/**
 * Loads a project's latest report once and shares it with every report page,
 * giving the whole [projectid] subtree one consistent view of the project.
 */
export const ProjectReportProvider = ({ projectId, children }: { projectId: string; children: React.ReactNode }) => {
    const [project, setProject] = useState<Project | null>(null);
    const [audit, setAudit] = useState<Audit | null>(null);
    const [loading, setLoading] = useState(true);
    const [auditing, setAuditing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const refresh = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { project, audit } = await getReport(projectId);
            setProject(project);
            setAudit(audit);
        } catch {
            setError('Failed to load this project report.');
        } finally {
            setLoading(false);
        }
    }, [projectId]);

    const runNow = useCallback(async () => {
        setAuditing(true);
        setError(null);
        try {
            const fresh = await runAuditApi(projectId);
            setAudit(fresh);
        } catch {
            setError('Audit failed. Please try again.');
        } finally {
            setAuditing(false);
        }
    }, [projectId]);

    useEffect(() => { refresh(); }, [refresh]);

    return (
        <Ctx.Provider value={{ projectId, project, audit, loading, auditing, error, refresh, runNow }}>
            {children}
        </Ctx.Provider>
    );
};

export const useProjectReport = () => {
    const ctx = useContext(Ctx);
    if (!ctx) throw new Error('useProjectReport must be used within ProjectReportProvider');
    return ctx;
};
