'use client';
import React from 'react';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import {
    ArrowLeft, RefreshCw, Loader2, Globe, Gauge, FileText, TrendingUp, Users, Sparkles, LayoutDashboard,
} from 'lucide-react';
import { ProjectReportProvider, useProjectReport } from '@/src/context/ProjectReport.context';

const TABS = [
    { key: '', label: 'Overview', icon: LayoutDashboard },
    { key: 'technicalseo', label: 'Technical', icon: Gauge },
    { key: 'contentanalysis', label: 'Content', icon: FileText },
    { key: 'trafficanalysis', label: 'Traffic', icon: TrendingUp },
    { key: 'competitoranalysis', label: 'Competitors', icon: Users },
    { key: 'aivisibility', label: 'AI Visibility', icon: Sparkles },
];

const HeaderBar = () => {
    const { project, audit, auditing, runNow, loading } = useProjectReport();
    const params = useParams();
    const pathname = usePathname();
    const id = params.projectid as string;
    const base = `/dashboard/${id}`;
    // The active segment is whatever follows the project id (empty = overview).
    const seg = pathname.replace(base, '').replace(/^\//, '').split('/')[0] || '';

    const lastAudit = audit?.createdAt
        ? new Date(audit.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
        : '—';

    return (
        <header className="shrink-0 border-b border-slate-900 bg-[#05070C]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-6 md:px-8 pt-5 pb-4">
                <div className="flex items-center gap-3 min-w-0">
                    <Link href="/dashboard" className="p-2 bg-zinc-900 border border-zinc-800 text-slate-400 hover:text-white hover:border-zinc-700 transition-colors shrink-0">
                        <ArrowLeft size={16} />
                    </Link>
                    {project?.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={project.image} alt="" className="w-9 h-9 object-cover border border-zinc-800 shrink-0" />
                    )}
                    <div className="min-w-0">
                        <h1 className="text-base font-black text-white tracking-tight truncate">
                            {project?.name || (loading ? 'Loading…' : 'Project')}
                        </h1>
                        {project?.liveUrl && (
                            <a href={project.liveUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-xs text-slate-500 hover:text-lime-400 transition-colors">
                                <Globe size={11} /> {project.liveUrl.replace(/^https?:\/\//, '')}
                            </a>
                        )}
                    </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[10px] text-slate-600 hidden sm:block">Last audit: <span className="text-slate-400 font-semibold">{lastAudit}</span></span>
                    <button
                        onClick={runNow}
                        disabled={auditing || loading}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-black bg-lime-400 hover:bg-lime-500 disabled:opacity-60 transition-all active:scale-[0.98]"
                    >
                        {auditing ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} strokeWidth={2.5} />}
                        {auditing ? 'Auditing…' : 'Run Audit'}
                    </button>
                </div>
            </div>

            {/* Tab nav */}
            <nav className="flex items-center gap-1 px-4 md:px-6 overflow-x-auto scrollbar-theme">
                {TABS.map((t) => {
                    const href = t.key ? `${base}/${t.key}` : base;
                    const active = seg === t.key;
                    const Icon = t.icon;
                    return (
                        <Link
                            key={t.key || 'overview'}
                            href={href}
                            className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap border-b-2 transition-colors ${
                                active
                                    ? 'border-lime-400 text-white'
                                    : 'border-transparent text-slate-500 hover:text-slate-300'
                            }`}
                        >
                            <Icon size={14} />
                            {t.label}
                        </Link>
                    );
                })}
            </nav>
        </header>
    );
};

export default function ProjectReportLayout({ children }: { children: React.ReactNode }) {
    const params = useParams();
    const id = params.projectid as string;

    return (
        <ProjectReportProvider projectId={id}>
            <div className="flex-1 h-full min-h-0 flex flex-col bg-[#05070C] text-slate-300 font-sans overflow-hidden">
                <HeaderBar />
                <div className="flex-1 min-h-0 overflow-y-auto scrollbar-theme p-6 md:p-8">
                    {children}
                </div>
            </div>
        </ProjectReportProvider>
    );
}
