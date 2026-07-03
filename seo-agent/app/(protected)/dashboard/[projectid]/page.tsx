'use client';
import React, { useEffect, useState } from 'react';
import { Award, Search, Percent, Users, History, RotateCcw, Loader2 } from 'lucide-react';
import { useProjectReport } from '@/src/context/ProjectReport.context';
import { getHistory, getVersions, rollbackVersion, formatMetricSafe, type HistoryPoint, type ProjectVersion } from './_shared';
import ReportGate from '../../../components/dashboard/ReportGate';
import Panel from '../../../components/charts/Panel';
import ScoreGauge from '../../../components/charts/ScoreGauge';
import CategoryRadar from '../../../components/charts/CategoryRadar';
import TrendChart from '../../../components/charts/TrendChart';
import MetricCard from '../../../components/charts/MetricCard';
import IssuesList from '../../../components/charts/IssuesList';
import SummaryPanel from '../../../components/charts/SummaryPanel';
import { scoreLabel } from '@/src/lib/seo';

const OverviewBody = () => {
    const { projectId, audit, refresh } = useProjectReport();
    const [trend, setTrend] = useState<HistoryPoint[]>([]);
    const [versions, setVersions] = useState<ProjectVersion[]>([]);
    const [rollingBack, setRollingBack] = useState<string | null>(null);

    useEffect(() => {
        getHistory(projectId, 'overallScore').then(setTrend).catch(() => {});
        getVersions(projectId).then(setVersions).catch(() => {});
    }, [projectId, audit?._id]);

    if (!audit) return null;

    const handleRollback = async (versionId: string) => {
        if (!window.confirm('Restore this version? Current config will be saved as a new version first.')) return;
        setRollingBack(versionId);
        try {
            await rollbackVersion(projectId, versionId);
            await refresh();
            const v = await getVersions(projectId);
            setVersions(v);
        } finally {
            setRollingBack(null);
        }
    };

    const quickWins = [...audit.issues].sort((a, b) => (b.impact || 0) - (a.impact || 0)).slice(0, 4);

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto animate-in fade-in duration-300">
            {/* Top row: health + radar */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Panel title="Overall SEO Health" className="flex flex-col items-center justify-center lg:col-span-1">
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

            {/* Trend + quick wins */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Panel title="Health Trend" subtitle="Overall score across audits">
                    <TrendChart data={trend} />
                </Panel>
                <Panel title="Quick Wins" subtitle="Highest-impact fixes first">
                    <IssuesList issues={quickWins} />
                </Panel>
            </div>

            <SummaryPanel
                meaning={`Your site scores ${audit.overallScore}/100 (${scoreLabel(audit.overallScore)}). This blends technical health, content quality, traffic signals and AI-engine visibility. ${audit.issues.filter(i => i.severity === 'critical').length > 0 ? 'There are critical issues dragging the score down — resolving them will move the needle fastest.' : 'No critical issues — focus on the quick wins to keep climbing.'}`}
                improvements={audit.recommendations.slice(0, 5)}
            />

            {/* Change history + rollback */}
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
                                    <button
                                        onClick={() => handleRollback(v._id)}
                                        disabled={!!rollingBack}
                                        className="inline-flex items-center gap-1 px-2.5 py-1 text-[10px] font-bold text-slate-300 bg-zinc-900 border border-zinc-800 hover:border-lime-500/50 hover:text-lime-400 disabled:opacity-50 transition-colors shrink-0"
                                    >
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

const OverviewPage = () => (
    <ReportGate>
        <OverviewBody />
    </ReportGate>
);

export default OverviewPage;
