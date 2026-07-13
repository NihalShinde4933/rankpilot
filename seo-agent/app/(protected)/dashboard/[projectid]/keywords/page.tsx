'use client';
import React from 'react';
import { ArrowUp, ArrowDown, Minus, Sparkles, ArrowUpRight } from 'lucide-react';
import { useProjectReport } from '@/src/context/ProjectReport.context';
import ReportGate from '../../../../components/dashboard/ReportGate';
import Panel from '../../../../components/charts/Panel';
import BreakdownDonut from '../../../../components/charts/BreakdownDonut';
import ComparisonBar from '../../../../components/charts/ComparisonBar';
import SummaryPanel from '../../../../components/charts/SummaryPanel';
import MetricCard from '../../../../components/charts/MetricCard';
import { formatMetricSafe, type KeywordIntent } from '../_shared';

const INTENT_COLOR: Record<KeywordIntent, string> = {
    transactional: '#22c55e',
    commercial: '#a3e635',
    informational: '#38bdf8',
    navigational: '#a78bfa',
};

const KeywordsBody = () => {
    const { audit } = useProjectReport();
    if (!audit) return null;
    const kws = audit.keywords;

    const top10 = kws.filter((k) => k.position <= 10).length;
    const aiTerms = kws.filter((k) => k.aiTerm).length;
    const avgPos = kws.length ? (kws.reduce((s, k) => s + k.position, 0) / kws.length).toFixed(1) : '0';

    const intentCounts = (['transactional', 'commercial', 'informational', 'navigational'] as KeywordIntent[]).map((intent) => ({
        name: intent[0].toUpperCase() + intent.slice(1),
        value: kws.filter((k) => k.intent === intent).length,
    })).filter((d) => d.value > 0);

    const buckets = [
        { label: 'Top 3', value: kws.filter((k) => k.position <= 3).length, highlight: true },
        { label: '4–10', value: kws.filter((k) => k.position > 3 && k.position <= 10).length },
        { label: '11–20', value: kws.filter((k) => k.position > 10 && k.position <= 20).length },
        { label: '21–50', value: kws.filter((k) => k.position > 20 && k.position <= 50).length },
        { label: '51+', value: kws.filter((k) => k.position > 50).length },
    ];

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto animate-in fade-in duration-300">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <MetricCard label="Tracked Keywords" value={kws.length} />
                <MetricCard label="Top 10 Rankings" value={top10} accent="#22c55e" />
                <MetricCard label="Avg Position" value={`#${avgPos}`} accent="#38bdf8" deltaGoodDown />
                <MetricCard label="AI-Visibility Terms" value={aiTerms} icon={<Sparkles size={15} />} accent="#a78bfa" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Panel title="Position Distribution" subtitle="How many keywords rank in each band" source={audit.sources?.keywords}>
                    <ComparisonBar data={buckets} />
                </Panel>
                <Panel title="Search Intent Mix" subtitle="What users want when they search" source={audit.sources?.keywords}>
                    <BreakdownDonut data={intentCounts} unit="" colors={intentCounts.map((d) => INTENT_COLOR[d.name.toLowerCase() as KeywordIntent])} />
                </Panel>
            </div>

            <Panel title="Keyword Matrix" subtitle="Positions, volume, difficulty, intent & AI vectors" source={audit.sources?.keywords}>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead>
                            <tr className="text-slate-500 border-b border-zinc-800">
                                <th className="py-2 pr-4 font-bold uppercase tracking-wider text-[10px]">Keyword</th>
                                <th className="py-2 px-3 font-bold uppercase tracking-wider text-[10px]">Pos</th>
                                <th className="py-2 px-3 font-bold uppercase tracking-wider text-[10px]">Δ</th>
                                <th className="py-2 px-3 font-bold uppercase tracking-wider text-[10px]">Volume</th>
                                <th className="py-2 px-3 font-bold uppercase tracking-wider text-[10px]">Diff.</th>
                                <th className="py-2 px-3 font-bold uppercase tracking-wider text-[10px]">Intent</th>
                                <th className="py-2 pl-3 font-bold uppercase tracking-wider text-[10px]">AI</th>
                            </tr>
                        </thead>
                        <tbody>
                            {kws.map((k, i) => {
                                const delta = k.previousPosition - k.position; // positive = improved (moved up)
                                const DeltaIcon = delta === 0 ? Minus : delta > 0 ? ArrowUp : ArrowDown;
                                const deltaColor = delta === 0 ? 'text-slate-500' : delta > 0 ? 'text-emerald-400' : 'text-rose-400';
                                return (
                                    <tr key={i} className="border-b border-zinc-900 hover:bg-white/[0.02]">
                                        <td className="py-2.5 pr-4">
                                            <a href={k.url} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-slate-200 hover:text-lime-400 transition-colors font-medium">
                                                {k.term} <ArrowUpRight size={10} />
                                            </a>
                                        </td>
                                        <td className="py-2.5 px-3 font-bold text-white">#{k.position}</td>
                                        <td className={`py-2.5 px-3 font-bold ${deltaColor}`}>
                                            <span className="inline-flex items-center gap-0.5"><DeltaIcon size={11} />{Math.abs(delta)}</span>
                                        </td>
                                        <td className="py-2.5 px-3 text-slate-400">{formatMetricSafe(k.volume)}</td>
                                        <td className="py-2.5 px-3 text-slate-400">{k.difficulty}</td>
                                        <td className="py-2.5 px-3">
                                            <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wider" style={{ color: INTENT_COLOR[k.intent], background: `${INTENT_COLOR[k.intent]}1a` }}>
                                                {k.intent.slice(0, 4)}
                                            </span>
                                        </td>
                                        <td className="py-2.5 pl-3">{k.aiTerm ? <Sparkles size={13} className="text-lime-400" /> : <span className="text-slate-700">—</span>}</td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>
            </Panel>

            <SummaryPanel
                title="What the keyword matrix tells you"
                meaning={`You track ${kws.length} keywords with ${top10} in the top 10 (avg position #${avgPos}). Green deltas mean you moved up; red means you slipped. Intent flags show whether searchers want to buy (transactional), compare (commercial), or learn (informational) — matching content to intent is what converts rankings into revenue. ${aiTerms} terms are flagged as AI-visibility vectors (how LLMs like Perplexity/Gemini surface you).`}
                improvements={[
                    'Prioritize transactional/commercial keywords near page 1 — small position gains there drive the most revenue.',
                    'Create intent-matched content: buying guides for commercial terms, how-tos for informational.',
                    'Target AI-visibility terms with clear, citable, structured answers so LLMs quote you.',
                    'Watch red-delta keywords — investigate what changed (competitor content, lost links) and respond.',
                ]}
            />
        </div>
    );
};

const KeywordsPage = () => (
    <ReportGate>
        <KeywordsBody />
    </ReportGate>
);

export default KeywordsPage;
