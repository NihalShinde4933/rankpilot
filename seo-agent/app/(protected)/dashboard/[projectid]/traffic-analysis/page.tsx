'use client';
import React, { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { TrendingUp, Smartphone, Monitor, Search as SearchIcon, FileText, Link2 } from 'lucide-react';
import { getTrafficAnalysis, type TrafficAnalysisData } from '@/src/lib/seo';
import ReportGate from '@/app/components/dashboard/ReportGate';
import Panel from '@/app/components/charts/Panel';
import BreakdownDonut from '@/app/components/charts/BreakdownDonut';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { formatMetric } from '@/src/lib/api';

const DEVICE_ICON: Record<string, React.ElementType> = { MOBILE: Smartphone, DESKTOP: Monitor, TABLET: Smartphone };

const TrafficAnalysisBody = () => {
    const params = useParams();
    const projectId = params.projectid as string;
    const [data, setData] = useState<TrafficAnalysisData | null>(null);
    const [loading, setLoading] = useState(true);


    useEffect(() => {
        getTrafficAnalysis(projectId).then(setData).finally(() => setLoading(false));
    }, [projectId]);

    if (loading) return <div className="py-24 text-center text-sm text-slate-500">Loading traffic analysis…</div>;

    // const sourceData = data?.channels
    //     ? Object.entries(data.channels.sources).map(([name, value]) => ({ name: name[0].toUpperCase() + name.slice(1), value }))
    //     : [];
    const sourceData = data?.channels
        ? Array.isArray(data.channels.sources)
            ? data.channels.sources.map((c) => ({ name: c.channel, value: c.sessions }))
            : Object.entries(data.channels.sources).map(([name, value]) => ({ name: name[0].toUpperCase() + name.slice(1), value: value as number }))
        : [];

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto animate-in fade-in duration-300">
            <h1 className="text-lg font-black text-white flex items-center gap-2"><TrendingUp size={18} className="text-lime-400" /> Traffic Analysis</h1>

            {!data?.gscConnected ? (
                <Panel title="Search Traffic">
                    <div className="flex flex-col items-center justify-center py-10 gap-3 text-center">
                        <Link2 size={22} className="text-slate-600" />
                        <p className="text-xs text-slate-500 max-w-[320px]">
                            Connect Google Search Console in Settings to see real search traffic, device breakdown, and top queries/pages.
                        </p>
                        <Link href={`/dashboard/${projectId}/settings`} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-black bg-lime-400 hover:bg-lime-500 transition-colors">
                            Go to Settings
                        </Link>
                    </div>
                </Panel>
            ) : (
                <>
                    <Panel title="Search Traffic Trend" subtitle="Last 30 days · Search Console">
                        <ResponsiveContainer width="100%" height={220}>
                            <AreaChart data={data.trend ?? []} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="clicksFill" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="0%" stopColor="#a3e635" stopOpacity={0.35} />
                                        <stop offset="100%" stopColor="#a3e635" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                                <Tooltip contentStyle={{ background: '#0a0a0a', border: '1px solid #27272a', fontSize: 11 }} />
                                <Area type="monotone" dataKey="traffic" name="Clicks" stroke="#a3e635" strokeWidth={2} fill="url(#clicksFill)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </Panel>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* <Panel title="Device Breakdown" action={<Smartphone size={16} className="text-slate-500" />}>
                            <div className="space-y-2">
                                {(data.devices ?? []).map((d) => {
                                    const Icon = DEVICE_ICON[d.key] || Monitor;
                                    return (
                                        <div key={d.key} className="flex items-center justify-between gap-3 p-2.5 bg-black/30 border border-zinc-900">
                                            <span className="inline-flex items-center gap-2 text-xs text-slate-300"><Icon size={13} /> {d.key}</span>
                                            <span className="text-xs font-bold text-lime-400">{formatMetric(d.clicks)} clicks</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </Panel> */}
                        <Panel title="Device Breakdown" action={<Smartphone size={16} className="text-slate-500" />}>
                            <div className="space-y-2">
                                {(data.devices ?? []).map((d: any) => {
                                    const label = d.device || d.key;
                                    const value = d.sessions ?? d.clicks;
                                    const Icon = DEVICE_ICON[label?.toUpperCase()] || Monitor;
                                    return (
                                        <div key={label} className="flex items-center justify-between gap-3 p-2.5 bg-black/30 border border-zinc-900">
                                            <span className="inline-flex items-center gap-2 text-xs text-slate-300"><Icon size={13} /> {label}</span>
                                            <span className="text-xs font-bold text-lime-400">{formatMetric(value)} {d.sessions != null ? 'sessions' : 'clicks'}</span>
                                        </div>
                                    );
                                })}
                            </div>
                        </Panel>

                        <Panel title="Top Queries" action={<SearchIcon size={16} className="text-slate-500" />}>
                            <div className="space-y-1.5 max-h-64 overflow-y-auto">
                                {(data.topQueries ?? []).map((q) => (
                                    <div key={q.key} className="flex items-center justify-between gap-3 px-2.5 py-1.5 bg-black/30 border border-zinc-900">
                                        <span className="text-xs text-slate-300 truncate">{q.key}</span>
                                        <span className="text-[11px] text-slate-500 shrink-0">{formatMetric(q.clicks)} · #{q.position}</span>
                                    </div>
                                ))}
                            </div>
                        </Panel>
                    </div>

                    <Panel title="Top Pages" action={<FileText size={16} className="text-slate-500" />}>
                        <div className="space-y-1.5 max-h-64 overflow-y-auto">
                            {(data.topPages ?? []).map((p) => (
                                <div key={p.key} className="flex items-center justify-between gap-3 px-2.5 py-1.5 bg-black/30 border border-zinc-900">
                                    <span className="text-xs text-slate-300 truncate">{p.key.replace(/^https?:\/\/[^/]+/, '')}</span>
                                    <span className="text-[11px] text-slate-500 shrink-0">{formatMetric(p.clicks)} clicks</span>
                                </div>
                            ))}
                        </div>
                    </Panel>
                </>
            )}

            {data?.channels && (
                <Panel title="Traffic by Channel" subtitle="Estimated — connect Google Analytics for real channel data">
                    <BreakdownDonut data={sourceData} colors={['#a3e635', '#38bdf8', '#a78bfa', '#f59e0b', '#f43f5e']} height={220} />
                </Panel>
            )}
        </div>
    );
};

const TrafficAnalysisPage = () => (
    <ReportGate>
        <TrafficAnalysisBody />
    </ReportGate>
);

export default TrafficAnalysisPage;