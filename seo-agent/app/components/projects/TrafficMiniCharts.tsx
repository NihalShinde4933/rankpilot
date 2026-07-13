'use client';
import React from 'react';
import Link from 'next/link';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { Link2, TrendingUp } from 'lucide-react';
import Panel from '../charts/Panel';

interface TrafficPoint { date: string; traffic: number; impressions: number; ctr: number }
interface TrafficData { gscConnected: boolean; message?: string; data: TrafficPoint[] | null }

export const TrafficMiniChart = ({ traffic, projectId }: { traffic: TrafficData; projectId: string }) => {
    if (!traffic.gscConnected) {
        return (
            <Panel title="Traffic" subtitle="Real clicks, impressions & CTR" action={<TrendingUp size={16} className="text-slate-500" />}>
                <div className="flex flex-col items-center justify-center py-8 gap-3 text-center">
                    <Link2 size={22} className="text-slate-600" />
                    <p className="text-xs text-slate-500 max-w-[280px]">
                        {traffic.message || 'Connect Google Search Console to see real traffic, impressions, clicks, and CTR for this site.'}
                    </p>
                    <Link
                        href={`/dashboard/${projectId}/settings`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-black bg-lime-400 hover:bg-lime-500 transition-colors"
                    >
                        Connect Search Console
                    </Link>
                </div>
            </Panel>
        );
    }

    const series = traffic.data ?? [];
    if (series.length === 0) {
        return (
            <Panel title="Traffic" subtitle="Real clicks, impressions & CTR" action={<TrendingUp size={16} className="text-slate-500" />}>
                <p className="text-xs text-slate-600 py-8 text-center">No traffic data yet — check back after the next sync.</p>
            </Panel>
        );
    }

    return (
        <Panel title="Traffic" subtitle="Last 30 days · Search Console" action={<TrendingUp size={16} className="text-slate-500" />}>
            <ResponsiveContainer width="100%" height={180}>
                <AreaChart data={series} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
                    <defs>
                        <linearGradient id="trafficFill" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#a3e635" stopOpacity={0.35} />
                            <stop offset="100%" stopColor="#a3e635" stopOpacity={0} />
                        </linearGradient>
                    </defs>
                    <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                    <Tooltip
                        contentStyle={{ background: '#0a0a0a', border: '1px solid #27272a', fontSize: 11 }}
                        labelStyle={{ color: '#94a3b8' }}
                    />
                    <Area type="monotone" dataKey="traffic" stroke="#a3e635" strokeWidth={2} fill="url(#trafficFill)" />
                </AreaChart>
            </ResponsiveContainer>
        </Panel>
    );
};