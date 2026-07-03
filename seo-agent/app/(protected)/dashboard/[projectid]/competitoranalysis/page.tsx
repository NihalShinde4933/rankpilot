'use client';
import React from 'react';
import { Users } from 'lucide-react';
import { useProjectReport } from '@/src/context/ProjectReport.context';
import ReportGate from '../../../../components/dashboard/ReportGate';
import Panel from '../../../../components/charts/Panel';
import ComparisonBar from '../../../../components/charts/ComparisonBar';
import BreakdownDonut from '../../../../components/charts/BreakdownDonut';
import SummaryPanel from '../../../../components/charts/SummaryPanel';
import { formatMetricSafe } from '../_shared';

const CompetitorBody = () => {
    const { audit, project } = useProjectReport();
    if (!audit) return null;
    const comp = audit.competitors;
    const you = project?.name || 'You';

    // Authority comparison (you vs competitors) — derive "your" authority from technical+content.
    const yourAuthority = Math.round((audit.scores.technical + audit.scores.content) / 2);
    const authorityBars = [
        { label: you, value: yourAuthority, highlight: true },
        ...comp.map((c) => ({ label: c.domain, value: c.authority })),
    ].sort((a, b) => b.value - a.value);

    const trafficBars = [
        { label: you, value: audit.traffic.visits, highlight: true },
        ...comp.map((c) => ({ label: c.domain, value: c.estimatedTraffic })),
    ].sort((a, b) => b.value - a.value);

    const shareOfVoice = [
        { name: you, value: audit.traffic.visits },
        ...comp.map((c) => ({ name: c.domain, value: c.estimatedTraffic })),
    ];

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto animate-in fade-in duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Panel title="Domain Authority" subtitle="You vs. tracked competitors" source={audit.sources?.competitors}>
                    <ComparisonBar data={authorityBars} unit="/100" />
                </Panel>
                <Panel title="Estimated Traffic" subtitle="Monthly visits comparison" source={audit.sources?.competitors}>
                    <ComparisonBar data={trafficBars} color="#a78bfa" />
                </Panel>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Panel title="Share of Voice" subtitle="Your slice of the competitive traffic pie" source={audit.sources?.competitors}>
                    <BreakdownDonut data={shareOfVoice} unit="" />
                </Panel>

                <Panel title="Keyword Overlap" subtitle="Competitors ranked by shared keywords" source={audit.sources?.competitors} action={<Users size={16} className="text-slate-500" />}>
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="text-slate-500 border-b border-zinc-800">
                                    <th className="py-2 pr-4 font-bold uppercase tracking-wider text-[10px]">Competitor</th>
                                    <th className="py-2 px-4 font-bold uppercase tracking-wider text-[10px]">Overlap</th>
                                    <th className="py-2 pl-4 font-bold uppercase tracking-wider text-[10px]">Shared KW</th>
                                </tr>
                            </thead>
                            <tbody>
                                {comp.map((c, i) => (
                                    <tr key={i} className="border-b border-zinc-900 hover:bg-white/[0.02]">
                                        <td className="py-2.5 pr-4 text-slate-200 font-medium">{c.domain}</td>
                                        <td className="py-2.5 px-4 text-slate-400">{c.overlapPct}%</td>
                                        <td className="py-2.5 pl-4 text-slate-400">{formatMetricSafe(c.commonKeywords)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </Panel>
            </div>

            <SummaryPanel
                title="How to read the competitive landscape"
                meaning={`These are the domains competing for your keywords. Where a competitor has higher authority or traffic than you, they're likely out-ranking you on shared terms. High keyword overlap means you're fighting for the same audience — the gap in authority is what you need to close.`}
                improvements={[
                    'Identify keywords where competitors rank but you don\'t (keyword gaps) and create content targeting them.',
                    'Study the top-ranking competitor\'s content depth and match or exceed it.',
                    'Build authority through quality backlinks — the biggest differentiator in the authority bars above.',
                    'Target long-tail variations competitors ignore to win quick, low-difficulty rankings.',
                ]}
            />
        </div>
    );
};

const CompetitorAnalysisPage = () => (
    <ReportGate>
        <CompetitorBody />
    </ReportGate>
);

export default CompetitorAnalysisPage;
