'use client';
import React from 'react';
import { FileText, BookOpen, Layers, AlertTriangle, ArrowUpRight } from 'lucide-react';
import { useProjectReport } from '@/src/context/ProjectReport.context';
import ReportGate from '../../../../components/dashboard/ReportGate';
import Panel from '../../../../components/charts/Panel';
import ScoreGauge from '../../../../components/charts/ScoreGauge';
import MetricCard from '../../../../components/charts/MetricCard';
import IssuesList from '../../../../components/charts/IssuesList';
import SummaryPanel from '../../../../components/charts/SummaryPanel';
import { formatMetricSafe } from '../_shared';

const ContentBody = () => {
    const { audit } = useProjectReport();
    if (!audit) return null;
    const c = audit.content;
    const contentIssues = audit.issues.filter((i) => i.category === 'content');

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto animate-in fade-in duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Panel title="Content Score" source={audit.sources?.content} className="flex flex-col items-center justify-center">
                    <ScoreGauge score={c.score} />
                </Panel>
                <div className="lg:col-span-2 grid grid-cols-2 gap-3 content-start">
                    <MetricCard label="Readability" value={`${c.readability}/100`} icon={<BookOpen size={15} />} accent="#38bdf8" />
                    <MetricCard label="Avg Words / Page" value={formatMetricSafe(c.wordCountAvg)} icon={<FileText size={15} />} accent="#a78bfa" />
                    <MetricCard label="Indexed Pages" value={formatMetricSafe(c.indexedPages)} icon={<Layers size={15} />} accent="#22c55e" />
                    <MetricCard label="Thin Pages" value={c.thinPages} icon={<AlertTriangle size={15} />} accent="#f59e0b" deltaGoodDown />
                </div>
            </div>

            <Panel title="Top Pages" subtitle="Best-performing content by estimated traffic" source={audit.sources?.content}>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead>
                            <tr className="text-slate-500 border-b border-zinc-800">
                                <th className="py-2 pr-4 font-bold uppercase tracking-wider text-[10px]">Page</th>
                                <th className="py-2 px-4 font-bold uppercase tracking-wider text-[10px]">Traffic</th>
                                <th className="py-2 pl-4 font-bold uppercase tracking-wider text-[10px]">Score</th>
                            </tr>
                        </thead>
                        <tbody>
                            {c.topPages.map((p, i) => (
                                <tr key={i} className="border-b border-zinc-900 hover:bg-white/[0.02]">
                                    <td className="py-2.5 pr-4">
                                        <a href={p.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-slate-200 hover:text-lime-400 transition-colors font-medium">
                                            {p.title} <ArrowUpRight size={11} />
                                        </a>
                                    </td>
                                    <td className="py-2.5 px-4 text-slate-400">{formatMetricSafe(p.traffic)}</td>
                                    <td className="py-2.5 pl-4">
                                        <span className="font-bold" style={{ color: p.score >= 70 ? '#22c55e' : p.score >= 50 ? '#f59e0b' : '#f43f5e' }}>{p.score}</span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Panel>

            <SummaryPanel
                title="What content analysis tells you"
                meaning={`Content score (${c.score}/100) reflects depth, readability and topical coverage. You have ${formatMetricSafe(c.indexedPages)} indexed pages${c.thinPages > 0 ? `, but ${c.thinPages} are "thin" (little unique value) — these can drag down site-wide quality signals` : ' with healthy depth'}. Readability of ${c.readability}/100 indicates how easily visitors (and AI models) can parse your writing.`}
                improvements={[
                    'Expand or merge thin pages into comprehensive, intent-matching resources.',
                    'Add internal links from high-traffic pages to newer/weaker ones to spread authority.',
                    'Structure content with clear headings, lists and FAQs so search & AI engines can extract answers.',
                    'Refresh top pages regularly — freshness is a ranking and AI-citation signal.',
                ]}
            />

            <Panel title="Content Issues">
                <IssuesList issues={contentIssues} />
            </Panel>
        </div>
    );
};

const ContentAnalysisPage = () => (
    <ReportGate>
        <ContentBody />
    </ReportGate>
);

export default ContentAnalysisPage;
