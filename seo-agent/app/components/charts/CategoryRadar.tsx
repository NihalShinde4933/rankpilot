'use client';
import React from 'react';
import {
    Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip,
} from 'recharts';
import type { Scores } from '@/src/lib/seo';

const LABELS: Record<keyof Scores, string> = {
    technical: 'Technical',
    performance: 'Performance',
    content: 'Content',
    onPage: 'On-Page',
    traffic: 'Traffic',
    aiVisibility: 'AI Visibility',
};

/** Radar of the six SEO subscores. */
const CategoryRadar = ({ scores, height = 260 }: { scores: Scores; height?: number }) => {
    const data = (Object.keys(LABELS) as (keyof Scores)[]).map((k) => ({
        category: LABELS[k],
        value: scores[k] ?? 0,
    }));

    return (
        <ResponsiveContainer width="100%" height={height}>
            <RadarChart data={data} outerRadius="72%">
                <PolarGrid stroke="#1e293b" />
                <PolarAngleAxis dataKey="category" tick={{ fill: '#94a3b8', fontSize: 10 }} />
                <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Score" dataKey="value" stroke="#a3e635" fill="#a3e635" fillOpacity={0.35} />
                <Tooltip
                    contentStyle={{ background: '#0b0f19', border: '1px solid #1e293b', borderRadius: 0, fontSize: 12 }}
                    formatter={(v) => [`${v}/100`, 'Score']}
                />
            </RadarChart>
        </ResponsiveContainer>
    );
};

export default CategoryRadar;
