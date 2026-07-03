'use client';
import React from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';

export interface BarDatum { label: string; value: number; highlight?: boolean }

/** Horizontal comparison bars (e.g. competitor authority / traffic). */
const ComparisonBar = ({
    data, height = 240, color = '#38bdf8', highlightColor = '#a3e635', unit = '',
}: { data: BarDatum[]; height?: number; color?: string; highlightColor?: string; unit?: string }) => {
    return (
        <ResponsiveContainer width="100%" height={height}>
            <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 8, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                <XAxis type="number" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
                <YAxis type="category" dataKey="label" tick={{ fill: '#94a3b8', fontSize: 11 }} axisLine={false} tickLine={false} width={110} />
                <Tooltip
                    cursor={{ fill: '#ffffff08' }}
                    contentStyle={{ background: '#0b0f19', border: '1px solid #1e293b', borderRadius: 0, fontSize: 12 }}
                    formatter={(v) => [`${v}${unit}`, 'Value']}
                />
                <Bar dataKey="value" radius={[0, 3, 3, 0]}>
                    {data.map((d, i) => <Cell key={i} fill={d.highlight ? highlightColor : color} />)}
                </Bar>
            </BarChart>
        </ResponsiveContainer>
    );
};

export default ComparisonBar;
