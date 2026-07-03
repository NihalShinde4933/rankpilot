'use client';
import React from 'react';
import { RadialBarChart, RadialBar, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { scoreColor, scoreLabel } from '@/src/lib/seo';

interface ScoreGaugeProps {
    score: number;
    label?: string;
    size?: number;
    showLabel?: boolean;
}

/** Radial 0-100 health gauge with a color that reflects the score band. */
const ScoreGauge = ({ score, label, size = 180, showLabel = true }: ScoreGaugeProps) => {
    const color = scoreColor(score);
    const data = [{ name: 'score', value: score, fill: color }];

    return (
        <div className="relative flex flex-col items-center justify-center" style={{ width: size, height: size }}>
            <ResponsiveContainer width="100%" height="100%">
                <RadialBarChart
                    innerRadius="72%"
                    outerRadius="100%"
                    data={data}
                    startAngle={225}
                    endAngle={-45}
                >
                    <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                    <RadialBar background={{ fill: '#1e293b' }} dataKey="value" cornerRadius={20} />
                </RadialBarChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-4xl font-black" style={{ color }}>{score}</span>
                {showLabel && (
                    <span className="text-[10px] font-bold uppercase tracking-widest mt-0.5" style={{ color }}>
                        {label || scoreLabel(score)}
                    </span>
                )}
            </div>
        </div>
    );
};

export default ScoreGauge;
