'use client';
import React from 'react';
import Link from 'next/link';
import { Sparkles, CheckCircle2, XCircle, ArrowRight } from 'lucide-react';
import Panel from '../charts/Panel';
import MetricCard from '../charts/MetricCard';

interface AiEngine { name: string; mentioned: boolean; sentiment: string; rank: number }
interface AiVisibilityData { mentions: number; citedPages: number; engines: AiEngine[]; estimated: boolean; detailLink: string }

const SENTIMENT_COLOR: Record<string, string> = {
    positive: '#22c55e', neutral: '#f59e0b', negative: '#f43f5e', absent: '#64748b',
};

export const AiVisibilitySummary = ({ ai }: { ai: AiVisibilityData | null }) => {
    if (!ai) {
        return (
            <Panel title="AI Visibility" action={<Sparkles size={16} className="text-slate-500" />}>
                <p className="text-xs text-slate-600 py-6 text-center">Run an audit to see AI visibility data.</p>
            </Panel>
        );
    }

    return (
        <Panel
            title="AI Visibility"
            subtitle={ai.estimated ? 'Estimated — connect a live provider for real data' : 'Live model data'}
            action={<Sparkles size={16} className="text-slate-500" />}
        >
            <div className="grid grid-cols-2 gap-3 mb-4">
                <MetricCard label="Mentions" value={ai.mentions} accent="#a78bfa" />
                <MetricCard label="Cited Pages" value={ai.citedPages} accent="#38bdf8" />
            </div>

            <div className="overflow-x-auto mb-4">
                <table className="w-full text-left text-xs">
                    <thead>
                        <tr className="text-slate-500 border-b border-zinc-800">
                            <th className="py-2 pr-4 font-bold uppercase tracking-wider text-[10px]">Model</th>
                            <th className="py-2 px-3 font-bold uppercase tracking-wider text-[10px]">Mentioned</th>
                            <th className="py-2 px-3 font-bold uppercase tracking-wider text-[10px]">Sentiment</th>
                            <th className="py-2 pl-3 font-bold uppercase tracking-wider text-[10px]">Rank</th>
                        </tr>
                    </thead>
                    <tbody>
                        {ai.engines.map((e) => (
                            <tr key={e.name} className="border-b border-zinc-900">
                                <td className="py-2 pr-4 text-slate-200 font-medium">{e.name}</td>
                                <td className="py-2 px-3">
                                    {e.mentioned ? <CheckCircle2 size={14} className="text-emerald-400" /> : <XCircle size={14} className="text-slate-600" />}
                                </td>
                                <td className="py-2 px-3 capitalize" style={{ color: SENTIMENT_COLOR[e.sentiment] }}>{e.sentiment}</td>
                                <td className="py-2 pl-3 text-slate-400">{e.mentioned ? `#${e.rank}` : '—'}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <Link href={ai.detailLink} className="inline-flex items-center gap-1 text-xs font-bold text-lime-400 hover:underline">
                View full AI Visibility <ArrowRight size={12} />
            </Link>
        </Panel>
    );
};