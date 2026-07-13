'use client';
import React, { useState } from 'react';
import { Star, MapPin, Code2, CheckCircle2, XCircle, Users, Copy, Check } from 'lucide-react';
import { useProjectReport } from '@/src/context/ProjectReport.context';
import ReportGate from '../../../../components/dashboard/ReportGate';
import Panel from '../../../../components/charts/Panel';
import ScoreGauge from '../../../../components/charts/ScoreGauge';
import MetricCard from '../../../../components/charts/MetricCard';
import SummaryPanel from '../../../../components/charts/SummaryPanel';
import BreakdownDonut from '../../../../components/charts/BreakdownDonut';
import { formatMetricSafe } from '../_shared';

const OutreachScript = ({ network, script }: { network: string; script: string }) => {
    const [copied, setCopied] = useState(false);
    const copy = () => { navigator.clipboard.writeText(script); setCopied(true); setTimeout(() => setCopied(false), 2000); };
    return (
        <div className="p-3 bg-black/30 border border-zinc-800">
            <div className="flex items-center justify-between mb-1.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-lime-400">{network}</span>
                <button onClick={copy} className="p-1 text-slate-500 hover:text-white transition-colors" title="Copy">
                    {copied ? <Check size={12} className="text-lime-400" /> : <Copy size={12} />}
                </button>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">{script}</p>
        </div>
    );
};

const LocalSocialBody = () => {
    const { audit } = useProjectReport();
    if (!audit) return null;
    const ls = audit.localSocial;

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto animate-in fade-in duration-300">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Panel title="Google Business Profile" subtitle="Completeness" source={audit.sources?.localSocial} className="flex flex-col items-center justify-center">
                    <ScoreGauge score={ls.gbpCompleteness} />
                </Panel>
                <div className="lg:col-span-2 grid grid-cols-2 gap-3 content-start">
                    <MetricCard label="Reviews" value={formatMetricSafe(ls.reviewCount)} icon={<Users size={15} />} accent="#38bdf8" />
                    <MetricCard label="Avg Rating" value={`${ls.avgRating}★`} icon={<Star size={15} />} accent="#f59e0b" />
                    <div className="bg-zinc-950 border border-zinc-800 p-4 flex items-center gap-3">
                        <MapPin size={18} className="text-lime-400 shrink-0" />
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Local Presence</p>
                            <p className="text-sm font-black text-white">{ls.gbpCompleteness >= 80 ? 'Strong' : ls.gbpCompleteness >= 50 ? 'Partial' : 'Weak'}</p>
                        </div>
                    </div>
                    <div className="bg-zinc-950 border border-zinc-800 p-4 flex items-center gap-3">
                        {ls.hasLocalSchema ? <CheckCircle2 size={18} className="text-emerald-400 shrink-0" /> : <XCircle size={18} className="text-rose-400 shrink-0" />}
                        <div>
                            <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Local Schema (JSON-LD)</p>
                            <p className="text-sm font-black text-white">{ls.hasLocalSchema ? 'Present' : 'Missing'}</p>
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Panel title="Social Profiles" subtitle="Connected networks & reach" source={audit.sources?.localSocial}>
                    <div className="space-y-2">
                        {ls.profiles.map((p) => (
                            <div key={p.network} className="flex items-center justify-between gap-3 p-3 bg-black/30 border border-zinc-800">
                                <div className="flex items-center gap-2.5">
                                    {p.connected ? <CheckCircle2 size={15} className="text-emerald-400" /> : <XCircle size={15} className="text-slate-600" />}
                                    <span className="text-sm font-semibold text-slate-200">{p.network}</span>
                                </div>
                                <span className="text-xs font-bold text-slate-400">{p.connected ? `${formatMetricSafe(p.followers)} followers` : 'Not connected'}</span>
                            </div>
                        ))}
                    </div>
                </Panel>

                <Panel title="AI-Generated Outreach Scripts" subtitle="Niche-aligned social posts, ready to publish" source={audit.sources?.localSocial} action={<Code2 size={16} className="text-slate-500" />}>
                    <div className="space-y-2">
                        {ls.outreachScripts.map((s, i) => <OutreachScript key={i} network={s.network} script={s.script} />)}
                    </div>
                </Panel>
            </div>

            {/* New: real review sentiment + recent reviews, only present when DataForSEO Business Data matched a profile */}
            {ls.reviewSentiment && (
                <Panel title="Review Sentiment" source={audit.sources?.localSocial}>
                    <BreakdownDonut
                        data={[
                            { name: 'Positive', value: ls.reviewSentiment.positive },
                            { name: 'Neutral', value: ls.reviewSentiment.neutral },
                            { name: 'Negative', value: ls.reviewSentiment.negative },
                        ]}
                        colors={['#22c55e', '#f59e0b', '#f43f5e']}
                    />
                </Panel>
            )}

            {ls.recentReviews && ls.recentReviews.length > 0 && (
                <Panel title="Recent Reviews" source={audit.sources?.localSocial}>
                    <div className="space-y-2 max-h-64 overflow-y-auto">
                        {ls.recentReviews.map((r, i) => (
                            <div key={i} className="p-3 bg-black/30 border border-zinc-800">
                                <div className="flex items-center justify-between mb-1">
                                    <span className="text-xs font-semibold text-slate-200">{r.author}</span>
                                    <span className="text-xs text-amber-400">{'★'.repeat(r.rating)}</span>
                                </div>
                                <p className="text-[11px] text-slate-500 line-clamp-2">{r.text}</p>
                            </div>
                        ))}
                    </div>
                </Panel>
            )}

            <SummaryPanel
                title="What local & social signals mean"
                meaning={`Local SEO and social presence drive discovery and trust. Your Google Business Profile is ${ls.gbpCompleteness}% complete with ${formatMetricSafe(ls.reviewCount)} reviews (${ls.avgRating}★). ${ls.hasLocalSchema ? 'Local Schema is present, helping search engines understand your business.' : 'Local Schema (JSON-LD) is missing — adding it helps you appear in local packs and rich results.'} Consistent social activity feeds both brand signals and AI-engine visibility.`}
                improvements={[
                    'Complete every Google Business Profile field (hours, photos, services, Q&A) and post weekly.',
                    'Actively request reviews after positive interactions and respond to all of them.',
                    'Add LocalBusiness JSON-LD structured data with NAP (name, address, phone) consistency.',
                    'Publish the outreach scripts above on a consistent cadence to build social + brand signals.',
                ]}
            />
        </div>
    );
};

const LocalSocialPage = () => (
    <ReportGate>
        <LocalSocialBody />
    </ReportGate>
);

export default LocalSocialPage;