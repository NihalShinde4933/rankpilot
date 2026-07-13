'use client';
import React from 'react';
import Panel from '../charts/Panel';
import ScoreGauge from '../charts/ScoreGauge';

const GAUGES = [
    { key: 'overall', label: 'Overall' },
    { key: 'technical', label: 'Technical' },
    { key: 'onPage', label: 'On-Page' },
    { key: 'content', label: 'Content' },
    { key: 'traffic', label: 'Traffic' },
    { key: 'aiVisibility', label: 'AI Visibility' },
] as const;

export const ScoreGaugeRow = ({ scores }: { scores: Record<string, number> | null }) => (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
        {GAUGES.map((g) => (
            <Panel key={g.key} title={g.label} className="flex flex-col items-center py-4">
                <ScoreGauge score={scores?.[g.key] ?? 0} size={90} showLabel={false} />
            </Panel>
        ))}
    </div>
);