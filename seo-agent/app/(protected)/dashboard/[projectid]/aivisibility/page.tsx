'use client';
import React from 'react';
import { Sparkles, CheckCircle2, XCircle, MessageSquare } from 'lucide-react';
import { useProjectReport } from '@/src/context/ProjectReport.context';
import ReportGate from '../../../../components/dashboard/ReportGate';
import Panel from '../../../../components/charts/Panel';
import ScoreGauge from '../../../../components/charts/ScoreGauge';
import SummaryPanel from '../../../../components/charts/SummaryPanel';

const SENTIMENT_COLOR: Record<string, string> = {
    positive: '#22c55e',
    neutral: '#f59e0b',
    negative: '#f43f5e',
    absent: '#64748b',
};

const AiVisibilityBody = () => {
    const { audit } = useProjectReport();
    if (!audit) return null;
    const ai = audit.aiVisibility;

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto animate-in fade-in duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Panel title="AI Visibility Score" source={audit.sources?.aiVisibility} className="flex flex-col items-center justify-center">
                    <ScoreGauge score={ai.score} />
                    <p className="text-xs text-slate-500 mt-3 text-center">Est. share of voice: <span className="text-lime-400 font-bold">{ai.sharePct}%</span></p>
                </Panel>

                <Panel title="Presence Across AI Engines" subtitle="Are you cited when users ask AI assistants?" source={audit.sources?.aiVisibility} className="lg:col-span-2">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {ai.engines.map((e) => (
                            <div key={e.name} className="flex items-center justify-between gap-3 p-3 bg-black/30 border border-zinc-800">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    {e.mentioned
                                        ? <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                                        : <XCircle size={16} className="text-slate-600 shrink-0" />}
                                    <div className="min-w-0">
                                        <p className="text-sm font-bold text-slate-200 truncate">{e.name}</p>
                                        <p className="text-[10px] capitalize" style={{ color: SENTIMENT_COLOR[e.sentiment] }}>
                                            {e.mentioned ? `${e.sentiment} · rank #${e.rank}` : 'not surfaced'}
                                        </p>
                                    </div>
                                </div>
                                {e.mentioned && (
                                    <span className="text-lg font-black shrink-0" style={{ color: SENTIMENT_COLOR[e.sentiment] }}>#{e.rank}</span>
                                )}
                            </div>
                        ))}
                    </div>
                </Panel>
            </div>

            {ai.mentions.length > 0 && (
                <Panel title="Where You Surface" subtitle="Representative prompts where your brand appears" source={audit.sources?.aiVisibility} action={<MessageSquare size={16} className="text-slate-500" />}>
                    <div className="space-y-2">
                        {ai.mentions.map((m, i) => (
                            <div key={i} className="p-3 bg-black/30 border border-zinc-800">
                                <p className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                                    <Sparkles size={12} className="text-lime-400" /> &ldquo;{m.prompt}&rdquo;
                                </p>
                                <p className="text-xs text-slate-500 mt-1 pl-5">{m.summary}</p>
                            </div>
                        ))}
                    </div>
                </Panel>
            )}

            <SummaryPanel
                title="What AI visibility means"
                meaning={`As users increasingly ask ChatGPT, Claude, Perplexity and Gemini instead of searching, being cited in AI answers is a new growth channel. You currently surface in ${ai.engines.filter(e => e.mentioned).length} of ${ai.engines.length} engines (${ai.sharePct}% share of voice). ${audit.sources?.aiVisibility === 'claude' ? 'This assessment was generated live by Claude.' : 'This is a simulated estimate — add an ANTHROPIC_API_KEY to get a live Claude-generated assessment.'}`}
                improvements={audit.recommendations}
            />
        </div>
    );
};

const AiVisibilityPage = () => (
    <ReportGate>
        <AiVisibilityBody />
    </ReportGate>
);

export default AiVisibilityPage;
