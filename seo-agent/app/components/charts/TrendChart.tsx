'use client';
import React from 'react';
import {
    AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from 'recharts';
import type { HistoryPoint } from '@/src/lib/seo';

interface TrendChartProps {
    data: HistoryPoint[];
    color?: string;
    height?: number;
    valueFormatter?: (v: number) => string;
    /** Lower value = better (e.g. avg position, LCP) — flips nothing, just context. */
}

const fmtDate = (d: string) =>
    new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

/** Colorful area trend chart for a single metric over time. */
const TrendChart = ({ data, color = '#a3e635', height = 220, valueFormatter }: TrendChartProps) => {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center text-xs text-slate-600" style={{ height }}>
                Not enough history yet — run more audits to build a trend.
            </div>
        );
    }
    const gradientId = `grad-${color.replace('#', '')}`;

    return (
        <ResponsiveContainer width="100%" height={height}>
            <AreaChart data={data} margin={{ top: 8, right: 12, left: -8, bottom: 0 }}>
                <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={color} stopOpacity={0.35} />
                        <stop offset="95%" stopColor={color} stopOpacity={0} />
                    </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="date" tickFormatter={fmtDate} tick={{ fill: '#64748b', fontSize: 10 }} axisLine={{ stroke: '#1e293b' }} tickLine={false} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} width={40}
                    tickFormatter={valueFormatter ? (v) => valueFormatter(Number(v)) : undefined} />
                <Tooltip
                    contentStyle={{ background: '#0b0f19', border: '1px solid #1e293b', borderRadius: 0, fontSize: 12 }}
                    labelStyle={{ color: '#94a3b8' }}
                    labelFormatter={(l) => new Date(l).toLocaleString()}
                    formatter={(v) => [valueFormatter ? valueFormatter(Number(v)) : v, 'Value']}
                />
                <Area type="monotone" dataKey="value" stroke={color} strokeWidth={2} fill={`url(#${gradientId})`} />
            </AreaChart>
        </ResponsiveContainer>
    );
};

export default TrendChart;
