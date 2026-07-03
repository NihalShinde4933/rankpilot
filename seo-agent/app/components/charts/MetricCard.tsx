'use client';
import React from 'react';
import { ArrowUp, ArrowDown, Minus } from 'lucide-react';

interface MetricCardProps {
    label: string;
    value: string | number;
    icon?: React.ReactNode;
    delta?: number;             // positive = up
    deltaGoodDown?: boolean;    // true when a lower value is better (rank, LCP)
    accent?: string;
    hint?: string;
}

/** Compact KPI tile with an optional delta indicator. */
const MetricCard = ({ label, value, icon, delta, deltaGoodDown = false, accent = '#a3e635', hint }: MetricCardProps) => {
    const hasDelta = typeof delta === 'number' && delta !== 0;
    const isUp = (delta ?? 0) > 0;
    const good = hasDelta ? (deltaGoodDown ? !isUp : isUp) : false;
    const DeltaIcon = !hasDelta ? Minus : isUp ? ArrowUp : ArrowDown;

    return (
        <div className="bg-zinc-950 border border-zinc-800 p-4 flex flex-col gap-2 hover:border-zinc-700 transition-colors">
            <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{label}</span>
                {icon && <span style={{ color: accent }}>{icon}</span>}
            </div>
            <div className="flex items-end justify-between gap-2">
                <span className="text-2xl font-black text-white leading-none">{value}</span>
                {hasDelta && (
                    <span className={`inline-flex items-center gap-0.5 text-xs font-bold ${good ? 'text-emerald-400' : 'text-rose-400'}`}>
                        <DeltaIcon size={12} />
                        {Math.abs(delta as number)}
                    </span>
                )}
            </div>
            {hint && <span className="text-[10px] text-slate-600">{hint}</span>}
        </div>
    );
};

export default MetricCard;
