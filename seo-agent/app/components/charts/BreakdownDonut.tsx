'use client';
import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

export interface DonutSlice { name: string; value: number }

const PALETTE = ['#a3e635', '#38bdf8', '#f59e0b', '#a78bfa', '#f43f5e', '#22c55e'];

/** Donut chart for categorical breakdowns (traffic sources, devices, etc.). */
const BreakdownDonut = ({
    data, height = 240, unit = '%', colors = PALETTE,
}: { data: DonutSlice[]; height?: number; unit?: string; colors?: string[] }) => {
    return (
        <ResponsiveContainer width="100%" height={height}>
            <PieChart>
                <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    innerRadius="55%"
                    outerRadius="80%"
                    paddingAngle={2}
                    stroke="#05070c"
                >
                    {data.map((_, i) => <Cell key={i} fill={colors[i % colors.length]} />)}
                </Pie>
                <Tooltip
                    contentStyle={{ background: '#0b0f19', border: '1px solid #1e293b', borderRadius: 0, fontSize: 12 }}
                    formatter={(v, n) => [`${v}${unit}`, n]}
                />
                <Legend wrapperStyle={{ fontSize: 11, color: '#94a3b8' }} />
            </PieChart>
        </ResponsiveContainer>
    );
};

export default BreakdownDonut;
