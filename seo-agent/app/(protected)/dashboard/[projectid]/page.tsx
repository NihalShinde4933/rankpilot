'use client';
import React, { useEffect, useState } from 'react';
import { Award, Search, Percent, Users, History, RotateCcw, Loader2, FileDown, ArrowUp, ArrowDown, Minus, GitCompareArrows } from 'lucide-react';
import { useProjectReport } from '@/src/context/ProjectReport.context';
import {
    getHistory, getVersions, rollbackVersion, getAudits, formatMetricSafe,
    type HistoryPoint, type ProjectVersion, type Audit,
} from './_shared';
import ReportGate from '../../../components/dashboard/ReportGate';
import Panel from '../../../components/charts/Panel';
import ScoreGauge from '../../../components/charts/ScoreGauge';
import CategoryRadar from '../../../components/charts/CategoryRadar';
import TrendChart from '../../../components/charts/TrendChart';
import MetricCard from '../../../components/charts/MetricCard';
import IssuesList from '../../../components/charts/IssuesList';
import SummaryPanel from '../../../components/charts/SummaryPanel';
import { scoreLabel } from '@/src/lib/seo';
import { useControlHub } from '@/src/hooks/useControlHub';
import { GeoSelector } from '@/app/components/projects/GeoSelector';
import { ScoreGaugeRow } from '@/app/components/projects/ScoreGuageRow';
import { PrioritiesList } from '@/app/components/projects/PrioritiesList';
import { OpportunityFeed } from '@/app/components/projects/OpportunityFeed';
import { OverallInsightsGrid } from '@/app/components/projects/OverallInsightsGrid';
import { TrafficMiniChart } from '@/app/components/projects/TrafficMiniCharts';
import { AiVisibilitySummary } from '@/app/components/projects/AiVisibilitySummary';
import { approveRecommendation, dismissRecommendation } from '@/src/lib/seo'; // add these two helpers — see note below

const DELTA_ROWS: { key: keyof Audit['scores'] | 'overallScore'; label: string }[] = [
    { key: 'overallScore', label: 'Overall Health' },
    { key: 'technical', label: 'Technical' },
    { key: 'performance', label: 'Performance' },
    { key: 'content', label: 'Content' },
    { key: 'onPage', label: 'On-Page' },
    { key: 'traffic', label: 'Traffic' },
    { key: 'aiVisibility', label: 'AI Visibility' },
];

const DeltaRow = ({ label, current, previous }: { label: string; current: number; previous?: number }) => {
    const delta = previous == null ? null : current - previous;
    const Icon = delta == null || delta === 0 ? Minus : delta > 0 ? ArrowUp : ArrowDown;
    const color = delta == null || delta === 0 ? 'text-slate-500' : delta > 0 ? 'text-emerald-400' : 'text-rose-400';
    return (
        <tr className="border-b border-zinc-900">
            <td className="py-2 pr-4 text-slate-300 font-medium">{label}</td>
            <td className="py-2 px-4 text-white font-bold">{current}</td>
            <td className="py-2 px-4 text-slate-500">{previous ?? '—'}</td>
            <td className={`py-2 pl-4 font-bold ${color}`}>
                <span className="inline-flex items-center gap-1"><Icon size={12} />{delta == null ? '—' : Math.abs(delta)}</span>
            </td>
        </tr>
    );
};

const ControlHubBody = () => {
    const { projectId, audit, refresh } = useProjectReport();
    const { data: hub, loading: hubLoading, country, language, changeGeo, refresh: refreshHub } = useControlHub(projectId);
    const [trend, setTrend] = useState<HistoryPoint[]>([]);
    const [versions, setVersions] = useState<ProjectVersion[]>([]);
    const [audits, setAudits] = useState<Audit[]>([]);
    const [rollingBack, setRollingBack] = useState<string | null>(null);

    useEffect(() => {
        getHistory(projectId, 'overallScore').then(setTrend).catch(() => { });
        getVersions(projectId).then(setVersions).catch(() => { });
        getAudits(projectId).then(setAudits).catch(() => { });
    }, [projectId, audit?._id]);

    if (!audit) return null;

    const previous = audits.length > 1 ? audits[1] : undefined;
    const prevVal = (k: string) => previous ? (k === 'overallScore' ? previous.overallScore : previous.scores[k as keyof Audit['scores']]) : undefined;
    const curVal = (k: string) => (k === 'overallScore' ? audit.overallScore : audit.scores[k as keyof Audit['scores']]);

    const handleRollback = async (versionId: string) => {
        if (!window.confirm('Restore this version? Current config will be saved as a new version first.')) return;
        setRollingBack(versionId);
        try {
            await rollbackVersion(projectId, versionId);
            await refresh();
            setVersions(await getVersions(projectId));
        } finally {
            setRollingBack(null);
        }
    };

    const handleApprove = async (id: string) => { await approveRecommendation(id); await refreshHub(); };
    const handleDismiss = async (id: string) => { await dismissRecommendation(id); await refreshHub(); };
    const handleView = (id: string) => { /* TODO: open a detail modal — placeholder for now */ console.log('view', id); };

    const quickWins = [...audit.issues].sort((a, b) => (b.impact || 0) - (a.impact || 0)).slice(0, 4);

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto animate-in fade-in duration-300">
            {/* Header + geo selector */}
            <div className="flex items-center justify-between">
                <h1 className="text-lg font-black text-white">Control Hub</h1>
                <GeoSelector country={country} language={language} onChange={changeGeo} />
            </div>

            {/* 6 score gauges */}
            <ScoreGaugeRow scores={hub?.scores ?? null} />

            {/* Overall insights strip */}
            {hub?.overallInsights && <OverallInsightsGrid insights={hub.overallInsights} />}

            {/* Traffic + AI Visibility summaries */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {hub?.traffic && <TrafficMiniChart traffic={hub.traffic} projectId={projectId} />}
                <AiVisibilitySummary ai={hub?.aiVisibility ?? null} />
            </div>
            
            {/* Priorities + Opportunity feed */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <PrioritiesList
                    items={hub?.priorities ?? []}
                    onApprove={handleApprove}
                    onDismiss={handleDismiss}
                    onView={handleView}
                />
                <OpportunityFeed items={hub?.opportunityFeed ?? []} />
            </div>

            {/* Existing: health + radar */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Panel
                    title="Overall SEO Health"
                    className="flex flex-col items-center justify-center lg:col-span-1"
                    action={
                        <button onClick={() => window.print()} className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-slate-300 bg-zinc-900 border border-zinc-800 hover:border-lime-500/50 hover:text-lime-400 transition-colors" title="Export a white-label PDF (print to PDF)">
                            <FileDown size={12} /> PDF
                        </button>
                    }
                >
                    <ScoreGauge score={audit.overallScore} />
                    <p className="text-xs text-slate-500 mt-3 text-center">Weighted across technical, content, traffic &amp; AI visibility.</p>
                </Panel>
                <Panel title="Category Breakdown" subtitle="Where you're strong and where to focus" className="lg:col-span-2">
                    <CategoryRadar scores={audit.scores} />
                </Panel>
            </div>

            {/* KPI row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <MetricCard label="Avg Position" value={`#${audit.traffic.avgPosition}`} icon={<Award size={15} />} deltaGoodDown />
                <MetricCard label="Impressions" value={formatMetricSafe(audit.traffic.impressions)} icon={<Search size={15} />} accent="#38bdf8" />
                <MetricCard label="CTR" value={`${audit.traffic.ctr}%`} icon={<Percent size={15} />} accent="#a78bfa" />
                <MetricCard label="Est. Traffic" value={formatMetricSafe(audit.traffic.visits)} icon={<Users size={15} />} accent="#22c55e" />
            </div>

            {/* Trend + delta comparison */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Panel title="Health Trend" subtitle="Overall score across audits">
                    <TrendChart data={trend} />
                </Panel>
                <Panel title="Delta Comparison" subtitle="Latest audit vs. the previous one" action={<GitCompareArrows size={16} className="text-slate-500" />}>
                    {previous ? (
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="text-slate-500 border-b border-zinc-800">
                                    <th className="py-2 pr-4 font-bold uppercase tracking-wider text-[10px]">Metric</th>
                                    <th className="py-2 px-4 font-bold uppercase tracking-wider text-[10px]">Now</th>
                                    <th className="py-2 px-4 font-bold uppercase tracking-wider text-[10px]">Prev</th>
                                    <th className="py-2 pl-4 font-bold uppercase tracking-wider text-[10px]">Δ</th>
                                </tr>
                            </thead>
                            <tbody>
                                {DELTA_ROWS.map((r) => <DeltaRow key={r.key} label={r.label} current={curVal(r.key)} previous={prevVal(r.key)} />)}
                            </tbody>
                        </table>
                    ) : (
                        <p className="text-xs text-slate-600 py-6 text-center">Run at least two audits to compare deltas over time.</p>
                    )}
                </Panel>
            </div>

            <Panel title="Quick Wins" subtitle="Highest-impact fixes first">
                <IssuesList issues={quickWins} />
            </Panel>

            <SummaryPanel
                meaning={`Your site scores ${audit.overallScore}/100 (${scoreLabel(audit.overallScore)}). This blends technical health, content quality, traffic signals and AI-engine visibility. ${audit.issues.filter(i => i.severity === 'critical').length > 0 ? 'There are critical issues dragging the score down — resolving them will move the needle fastest.' : 'No critical issues — focus on the quick wins to keep climbing.'}`}
                improvements={audit.recommendations.slice(0, 5)}
            />

            <Panel title="Change History" subtitle="Roll back if a change hurt production" action={<History size={16} className="text-slate-500" />}>
                {versions.length === 0 ? (
                    <p className="text-xs text-slate-600">No version history yet.</p>
                ) : (
                    <div className="space-y-2">
                        {versions.map((v, idx) => (
                            <div key={v._id} className="flex items-center justify-between gap-3 p-3 bg-black/30 border border-zinc-900">
                                <div className="min-w-0">
                                    <p className="text-xs font-semibold text-slate-200 truncate">{v.label}</p>
                                    <p className="text-[10px] text-slate-600">{new Date(v.createdAt).toLocaleString()}</p>
                                </div>
                                {idx === 0 ? (
                                    <span className="text-[9px] font-bold uppercase tracking-wider text-lime-400 shrink-0">Current</span>
                                ) : (
                                    <button onClick={() => handleRollback(v._id)} disabled={!!rollingBack} className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-slate-300 bg-zinc-900 border border-zinc-800 hover:border-lime-500/50 hover:text-lime-400 disabled:opacity-50 transition-colors shrink-0">
                                        {rollingBack === v._id ? <Loader2 size={11} className="animate-spin" /> : <RotateCcw size={11} />}
                                        Restore
                                    </button>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </Panel>
        </div>
    );
};

const ControlHubPage = () => (
    <ReportGate>
        <ControlHubBody />
    </ReportGate>
);

export default ControlHubPage;