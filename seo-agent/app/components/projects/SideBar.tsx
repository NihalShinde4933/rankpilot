'use client';
import { useProjectReport } from '@/src/context/ProjectReport.context';
import { useParams, usePathname } from 'next/dist/client/components/navigation';
import React, { useEffect, useState } from 'react'
import Link from 'next/link';
import {
    ArrowLeft, RefreshCw, Loader2, Globe, Gauge, KeyRound, Link2, Sparkles, MapPin,
    Settings as SettingsIcon, LayoutDashboard, ChevronDown, Swords, TrendingUp, PenTool,
} from 'lucide-react';

// Add a `subTabs` array to any tab to give it a collapsible nested menu.
// Each subtab's `key` is appended to the parent's path: /dashboard/[id]/audit/history
type SubTab = { key: string; label: string };
type Tab = { key: string; label: string; icon: React.ElementType; subTabs?: SubTab[] };

const TABS: Tab[] = [
    { key: '', label: 'Control Hub', icon: LayoutDashboard },
    { key: 'audit', label: 'Audit', icon: Gauge },
    { key: 'keywords', label: 'Keywords', icon: KeyRound },
    { key: 'competitor-analysis', label: 'Competitor Analysis', icon: Swords },
    { key: 'backlinks', label: 'Backlinks', icon: Link2 },
    { key: 'ai-visibility', label: 'AI Visibility', icon: Sparkles },
    { key: 'traffic-analysis', label: 'Traffic Analysis', icon: TrendingUp },
    { key: 'content-optimization', label: 'Content Optimization', icon: PenTool },
    { key: 'local-social', label: 'Local & Social', icon: MapPin },
    { key: 'settings', label: 'Settings', icon: SettingsIcon },
];

export const ProjectDashboardSidebar = () => {
    const { project, audit, auditing, runNow, loading } = useProjectReport();
    const params = useParams();
    const pathname = usePathname();
    const id = params.projectid as string;
    const base = `/dashboard/${id}`;

    // Segments after the project id: ['audit', 'history'] etc.
    const segments = pathname.replace(base, '').replace(/^\//, '').split('/').filter(Boolean);
    const seg = segments[0] || '';
    const subSeg = segments[1] || '';

    const [expanded, setExpanded] = useState<Record<string, boolean>>({});

    // Auto-expand whichever top-level tab is currently active.
    useEffect(() => {
        if (seg) setExpanded((prev) => ({ ...prev, [seg]: true }));
    }, [seg]);

    const lastAudit = audit?.createdAt
        ? new Date(audit.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
        : '—';

    const toggle = (key: string) =>
        setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));

    return (
        <header className="border-r border-slate-900 bg-[#05070C] h-screen">
            <nav className="flex h-screen flex-col py-6 px-3 md:px-4 overflow-y-auto scrollbar-theme w-64">

                {/* Logo */}
                <div className="flex items-center gap-2 px-2 mb-6">
                    <div className="w-7 h-7 rounded-md bg-lime-400 flex items-center justify-center shrink-0">
                        <Sparkles size={14} className="text-black" strokeWidth={2.5} />
                    </div>
                    <span className="text-sm font-black text-white tracking-tight truncate">
                        seopilot.ai
                    </span>
                </div>

                {/* Project header */}
                <Link
                    href="/dashboard"
                    className="group flex items-center gap-2.5 mb-5 px-2.5 py-2 rounded-lg border border-slate-800/80 bg-slate-900/40 hover:bg-slate-900/70 hover:border-slate-700 transition-colors"
                >
                    <ArrowLeft size={13} className="text-slate-500 group-hover:text-slate-300 transition-colors shrink-0" />
                    {project?.image && (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={project.image} alt="" className="w-6 h-6 rounded object-cover border border-slate-800 shrink-0" />
                    )}
                    <div className="min-w-0">
                        <p className="text-xs font-bold text-white truncate leading-tight">
                            {project?.name || (loading ? 'Loading…' : 'Project')}
                        </p>
                        {project?.liveUrl && (
                            <span className="inline-flex items-center gap-1 text-[10px] text-slate-500 truncate">
                                <Globe size={9} /> {project.liveUrl.replace(/^https?:\/\//, '')}
                            </span>
                        )}
                    </div>
                </Link>

                {/* Tabs */}
                <div className="flex flex-1 flex-col gap-0.5">
                    {TABS.map((t) => {
                        const href = t.key ? `${base}/${t.key}` : base;
                        const active = seg === t.key;
                        const Icon = t.icon;
                        const hasSubTabs = !!t.subTabs?.length;
                        const isExpanded = hasSubTabs && (expanded[t.key] ?? active);

                        return (
                            <div key={t.key || 'overview'}>
                                <div
                                    className={`group flex items-center rounded-lg transition-colors ${active
                                        ? 'bg-lime-400/10 text-white'
                                        : 'text-slate-500 hover:text-slate-200 hover:bg-slate-900/60'
                                        }`}
                                >
                                    <Link
                                        href={href}
                                        className="flex flex-1 items-center gap-2.5 px-2.5 py-2 text-[13px] font-semibold min-w-0"
                                    >
                                        <span className={`relative flex items-center justify-center shrink-0 ${active ? 'text-lime-400' : ''}`}>
                                            {active && (
                                                <span className="absolute -left-[13px] top-1/2 -translate-y-1/2 h-4 w-[3px] rounded-full bg-lime-400" />
                                            )}
                                            <Icon size={15} strokeWidth={2.25} />
                                        </span>
                                        <span className="truncate">{t.label}</span>
                                    </Link>

                                    {hasSubTabs && (
                                        <button
                                            onClick={() => toggle(t.key)}
                                            aria-label={isExpanded ? 'Collapse' : 'Expand'}
                                            className="px-2 py-2 text-slate-600 hover:text-slate-300 transition-colors shrink-0"
                                        >
                                            <ChevronDown
                                                size={13}
                                                className={`transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}`}
                                            />
                                        </button>
                                    )}
                                </div>

                                {/* Subtabs */}
                                {hasSubTabs && (
                                    <div
                                        className={`overflow-hidden transition-all duration-200 ease-in-out ${isExpanded ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                                            }`}
                                    >
                                        <div className="ml-[19px] pl-3 border-l border-slate-800 flex flex-col gap-0.5 py-1 mb-1">
                                            {t.subTabs!.map((st) => {
                                                const subHref = `${base}/${t.key}/${st.key}`;
                                                const subActive = active && subSeg === st.key;
                                                return (
                                                    <Link
                                                        key={st.key}
                                                        href={subHref}
                                                        className={`px-2.5 py-1.5 rounded-md text-[12.5px] font-medium truncate transition-colors ${subActive
                                                            ? 'text-lime-400 bg-lime-400/5'
                                                            : 'text-slate-500 hover:text-slate-200 hover:bg-slate-900/60'
                                                            }`}
                                                    >
                                                        {st.label}
                                                    </Link>
                                                );
                                            })}
                                        </div>
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>

                {/* Footer: audit status + run button */}
                <div className="mt-4 pt-4 border-t border-slate-900 flex flex-col gap-2.5 px-1">
                    <div className="flex items-center justify-between text-[10px] text-slate-600">
                        <span>Last audit</span>
                        <span className="text-slate-400 font-semibold">{lastAudit}</span>
                    </div>
                    <button
                        onClick={runNow}
                        disabled={auditing || loading}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-bold text-black bg-lime-400 hover:bg-lime-500 disabled:opacity-60 rounded-lg transition-all active:scale-[0.98]"
                    >
                        {auditing ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} strokeWidth={2.5} />}
                        {auditing ? 'Auditing…' : 'Run Audit'}
                    </button>
                </div>
            </nav>
        </header>
    );
}

export default ProjectDashboardSidebar