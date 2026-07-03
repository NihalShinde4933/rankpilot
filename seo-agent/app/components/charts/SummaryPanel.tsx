'use client';
import React from 'react';
import { Lightbulb, TrendingUp } from 'lucide-react';

interface SummaryPanelProps {
    /** Plain-language "what this data means". */
    meaning: string;
    /** Concrete "how to improve" steps. */
    improvements: string[];
    title?: string;
}

/** Explains what a section's data means and how to act on it. */
const SummaryPanel = ({ meaning, improvements, title = 'What this means' }: SummaryPanelProps) => {
    return (
        <div className="bg-gradient-to-br from-lime-950/20 to-zinc-950 border border-lime-900/30 p-5 flex flex-col gap-4">
            <div className="flex items-start gap-3">
                <div className="p-2 bg-lime-400/10 border border-lime-500/30 text-lime-400 shrink-0">
                    <TrendingUp size={16} />
                </div>
                <div>
                    <h4 className="text-sm font-bold text-white">{title}</h4>
                    <p className="text-xs text-slate-400 leading-relaxed mt-1">{meaning}</p>
                </div>
            </div>
            {improvements.length > 0 && (
                <div className="flex items-start gap-3 pt-3 border-t border-zinc-900">
                    <div className="p-2 bg-amber-400/10 border border-amber-500/30 text-amber-400 shrink-0">
                        <Lightbulb size={16} />
                    </div>
                    <div>
                        <h4 className="text-sm font-bold text-white">How to improve</h4>
                        <ul className="mt-1.5 space-y-1.5">
                            {improvements.map((tip, i) => (
                                <li key={i} className="text-xs text-slate-400 leading-relaxed flex gap-2">
                                    <span className="text-lime-400 font-bold">›</span>
                                    <span>{tip}</span>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </div>
    );
};

export default SummaryPanel;
