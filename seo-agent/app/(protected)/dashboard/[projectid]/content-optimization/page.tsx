'use client';
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { PenTool, Sparkles, FileCode2, Layers, GitPullRequest, Loader2, TrendingUp, DollarSign, X } from 'lucide-react';
import {
    getContentIdeas, generateContentBrief, getPageOptimizerData,
    type KeywordIdea, type ContentBrief, type OnPage, type Issue,
    CodeRecommendation,
    getCodeRecommendations,
    approveRecommendation,
} from '@/src/lib/seo';
import ReportGate from '@/app/components/dashboard/ReportGate';
import Panel from '@/app/components/charts/Panel';
import { SubTabBar, type SubTabItem } from '@/app/components/projects/SubTabBar';
import { formatMetric } from '@/src/lib/api';

type SubTab = 'ideas' | 'optimizer' | 'structure' | 'code';
const SUBTABS: SubTabItem<SubTab>[] = [
    { key: 'ideas', label: 'Content Ideas', icon: Sparkles },
    { key: 'optimizer', label: 'Page Optimizer', icon: FileCode2 },
    { key: 'structure', label: 'Structure / CTR', icon: Layers },
    { key: 'code', label: 'Code Changes', icon: GitPullRequest },
];

const INTENT_COLOR: Record<string, string> = {
    transactional: '#22c55e', commercial: '#a3e635', informational: '#38bdf8', navigational: '#a78bfa',
};

/* ------------------------------- Content Ideas ------------------------------- */

const ContentIdeasTab = ({ projectId }: { projectId: string }) => {
    const [ideas, setIdeas] = useState<KeywordIdea[]>([]);
    const [loading, setLoading] = useState(true);
    const [selected, setSelected] = useState<KeywordIdea | null>(null);
    const [brief, setBrief] = useState<ContentBrief | null>(null);
    const [generating, setGenerating] = useState(false);
    const [briefError, setBriefError] = useState<string | null>(null);

    useEffect(() => {
        getContentIdeas(projectId, 'US', 'en').then(setIdeas).finally(() => setLoading(false));
    }, [projectId]);

    const handleGenerate = async (idea: KeywordIdea) => {
        setSelected(idea);
        setBrief(null);
        setBriefError(null);
        setGenerating(true);
        try {
            const b = await generateContentBrief(projectId, idea.keyword, idea.intent);
            setBrief(b);
        } catch {
            setBriefError('Live brief generation unavailable — check that ANTHROPIC_API_KEY is configured.');
        } finally {
            setGenerating(false);
        }
    };

    if (loading) return <div className="py-12 text-center text-xs text-slate-500 flex items-center justify-center gap-2"><Loader2 size={14} className="animate-spin" /> Loading keyword ideas…</div>;

    if (ideas.length === 0) {
        return <p className="text-xs text-slate-600 py-8 text-center">No keyword ideas available yet — this may be pending DataForSEO account verification.</p>;
    }

    return (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            <div className="lg:col-span-3 overflow-x-auto">
                <table className="w-full text-left text-xs">
                    <thead>
                        <tr className="text-slate-500 border-b border-zinc-800">
                            <th className="py-2 pr-4 font-bold uppercase tracking-wider text-[10px]">Keyword</th>
                            <th className="py-2 px-3 font-bold uppercase tracking-wider text-[10px]">Volume</th>
                            <th className="py-2 px-3 font-bold uppercase tracking-wider text-[10px]">Diff.</th>
                            <th className="py-2 px-3 font-bold uppercase tracking-wider text-[10px]">Intent</th>
                            <th className="py-2 pl-3 font-bold uppercase tracking-wider text-[10px]"></th>
                        </tr>
                    </thead>
                    <tbody>
                        {ideas.map((idea) => (
                            <tr key={idea.keyword} className={`border-b border-zinc-900 hover:bg-white/[0.02] ${selected?.keyword === idea.keyword ? 'bg-lime-400/5' : ''}`}>
                                <td className="py-2.5 pr-4 text-slate-200 font-medium">{idea.keyword}</td>
                                <td className="py-2.5 px-3 text-slate-400">{formatMetric(idea.volume)}</td>
                                <td className="py-2.5 px-3 text-slate-400">{idea.difficulty}</td>
                                <td className="py-2.5 px-3">
                                    <span className="px-1.5 py-0.5 text-[9px] font-bold uppercase" style={{ color: INTENT_COLOR[idea.intent], background: `${INTENT_COLOR[idea.intent]}1a` }}>
                                        {idea.intent.slice(0, 4)}
                                    </span>
                                </td>
                                <td className="py-2.5 pl-3">
                                    <button onClick={() => handleGenerate(idea)} className="text-lime-400 hover:underline font-semibold text-[11px]">Generate Brief</button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="lg:col-span-2">
                {!selected && <p className="text-xs text-slate-600 py-8 text-center">Select a keyword to generate a content brief.</p>}
                {selected && generating && <div className="py-8 text-center text-xs text-slate-500 flex items-center justify-center gap-2"><Loader2 size={14} className="animate-spin" /> Generating brief…</div>}
                {selected && briefError && <p className="text-xs text-rose-400 py-8 text-center">{briefError}</p>}
                {selected && brief && !generating && (
                    <div className="bg-black/30 border border-zinc-800 p-4 space-y-3">
                        <div className="flex items-start justify-between gap-2">
                            <h3 className="text-sm font-bold text-white">{brief.title}</h3>
                            <button onClick={() => { setSelected(null); setBrief(null); }} className="text-slate-600 hover:text-white shrink-0"><X size={14} /></button>
                        </div>
                        <p className="text-[10px] text-slate-500">Target: <span className="text-lime-400">{brief.targetKeyword}</span> · ~{brief.suggestedWordCount} words</p>
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Outline</p>
                            <ul className="space-y-1">
                                {brief.outline.map((o, i) => <li key={i} className="text-xs text-slate-300">{i + 1}. {o}</li>)}
                            </ul>
                        </div>
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1.5">Talking Points</p>
                            <ul className="space-y-1 list-disc list-inside">
                                {brief.talkingPoints.map((t, i) => <li key={i} className="text-xs text-slate-400">{t}</li>)}
                            </ul>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

/* ------------------------------- Page Optimizer ------------------------------- */

const PageOptimizerTab = ({ projectId }: { projectId: string }) => {
    const [data, setData] = useState<{ onPage: OnPage | null; issues: Issue[]; message?: string } | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        getPageOptimizerData(projectId).then(setData).finally(() => setLoading(false));
    }, [projectId]);

    if (loading) return <div className="py-12 text-center text-xs text-slate-500">Loading…</div>;
    if (!data?.onPage) return <p className="text-xs text-slate-600 py-8 text-center">{data?.message || 'Run an audit first to see on-page optimization suggestions.'}</p>;

    return (
        <div className="space-y-4">
            <div className="bg-black/30 border border-zinc-800 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Current Title</p>
                <p className="text-sm text-slate-200">{data.onPage.title || <span className="text-rose-400">Missing</span>}</p>
                <p className="text-[10px] text-slate-600 mt-1">{data.onPage.titleLength} characters</p>
            </div>
            <div className="bg-black/30 border border-zinc-800 p-4">
                <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-1">Current Meta Description</p>
                <p className="text-sm text-slate-200">{data.onPage.metaDescription || <span className="text-rose-400">Missing</span>}</p>
                <p className="text-[10px] text-slate-600 mt-1">{data.onPage.metaLength} characters</p>
            </div>
            {data.issues.length > 0 && (
                <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-2">Related On-Page Issues</p>
                    <div className="space-y-2">
                        {data.issues.map((i) => (
                            <div key={i.id} className="p-3 bg-black/30 border border-zinc-800">
                                <p className="text-xs font-semibold text-slate-200">{i.title}</p>
                                <p className="text-[11px] text-slate-500 mt-0.5">{i.howToFix}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
};

/* --------------------------------- Placeholders --------------------------------- */

const ComingSoonTab = ({ label, note }: { label: string; note: string }) => (
    <div className="py-12 text-center">
        <p className="text-sm font-semibold text-slate-400 mb-1">{label}</p>
        <p className="text-xs text-slate-600 max-w-md mx-auto">{note}</p>
    </div>
);


const CodeChangesTab = ({ projectId }: { projectId: string }) => {
    const [items, setItems] = useState<CodeRecommendation[]>([]);
    const [loading, setLoading] = useState(true);
    const [expanded, setExpanded] = useState<string | null>(null);

    useEffect(() => {
        getCodeRecommendations(projectId).then(setItems).finally(() => setLoading(false));
    }, [projectId]);

    const handleApprove = async (id: string) => {
        await approveRecommendation(id);
        getCodeRecommendations(projectId).then(setItems);
    };

    if (loading) return <div className="py-12 text-center text-xs text-slate-500">Loading…</div>;
    if (items.length === 0) return <p className="text-xs text-slate-600 py-8 text-center">No code-level suggestions yet — these come from technical/on-page audit issues.</p>;

    return (
        <div className="space-y-2">
            {items.map((item) => (
                <div key={item.id} className="bg-black/30 border border-zinc-800">
                    <div className="flex items-center justify-between gap-3 p-3">
                        <div className="min-w-0">
                            <p className="text-xs font-semibold text-slate-200 truncate">{item.title}</p>
                            <p className="text-[10px] text-slate-500 truncate">{item.reason}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[9px] font-bold uppercase px-1.5 py-0.5" style={{
                                color: item.status === 'approved' ? '#22c55e' : '#64748b',
                                background: item.status === 'approved' ? '#22c55e1a' : '#64748b1a',
                            }}>{item.status}</span>
                            {item.status === 'open' && (
                                <button onClick={() => handleApprove(item.id)} className="text-[11px] font-bold text-lime-400 hover:underline">Suggest Fix</button>
                            )}
                            {item.codeChange && (
                                <button onClick={() => setExpanded(expanded === item.id ? null : item.id)} className="text-[11px] text-slate-400 hover:text-white">
                                    {expanded === item.id ? 'Hide' : 'View'}
                                </button>
                            )}
                        </div>
                    </div>
                    {expanded === item.id && item.codeChange && (
                        <div className="border-t border-zinc-800 p-3">
                            {item.codeChange.applied ? (
                                <a href={item.codeChange.diff} target="_blank" rel="noreferrer" className="text-xs text-lime-400 hover:underline inline-flex items-center gap-1">
                                    <GitPullRequest size={12} /> View Pull Request
                                </a>
                            ) : (
                                <>
                                    <p className="text-[10px] text-slate-500 mb-2 font-mono">{item.codeChange.filePath}</p>
                                    <pre className="text-[10px] text-slate-300 bg-black/60 border border-zinc-900 p-3 overflow-x-auto max-h-64 whitespace-pre-wrap">{item.codeChange.diff}</pre>
                                </>
                            )}
                        </div>
                    )}
                </div>
            ))}
        </div>
    );
};
/* ----------------------------------- Shell ----------------------------------- */

const ContentOptimizationBody = () => {
    const params = useParams();
    const projectId = params.projectid as string;
    const [tab, setTab] = useState<SubTab>('ideas');

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto animate-in fade-in duration-300">
            <h1 className="text-lg font-black text-white flex items-center gap-2"><PenTool size={18} className="text-lime-400" /> Content Optimization</h1>

            <SubTabBar tabs={SUBTABS} active={tab} onChange={setTab} />

            <Panel title={SUBTABS.find((t) => t.key === tab)?.label ?? ''}>
                {tab === 'ideas' && <ContentIdeasTab projectId={projectId} />}
                {tab === 'optimizer' && <PageOptimizerTab projectId={projectId} />}
                {tab === 'structure' && <ComingSoonTab label="Structure / CTR Suggestions" note="Matches your ranking pages against winning SERP structures (FAQ, list, table). Needs SERP feature data — coming after this page ships." />}
                {tab === 'code' && <CodeChangesTab projectId={projectId} />}
            </Panel>
        </div>
    );
};

const ContentOptimizationPage = () => (
    <ReportGate>
        <ContentOptimizationBody />
    </ReportGate>
);

export default ContentOptimizationPage;