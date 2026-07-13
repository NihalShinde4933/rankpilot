'use client';
import React from 'react';
import { CheckCircle2, XCircle, Eye } from 'lucide-react';
import Panel from '../charts/Panel';

interface Priority { id: string; title: string; reason: string; category: string; impactScore: number; status: string }

const CATEGORY_COLOR: Record<string, string> = {
    technical: '#38bdf8', onPage: '#a3e635', content: '#f59e0b',
    keyword: '#a78bfa', backlink: '#f43f5e', aiVisibility: '#22c55e', competitor: '#64748b',
};

export const PrioritiesList = ({ items, onApprove, onDismiss, onView }: {
    items: Priority[];
    onApprove: (id: string) => void;
    onDismiss: (id: string) => void;
    onView: (id: string) => void;
}) => (
    <Panel title="This Week's Priorities" subtitle="Top 5 by impact score">
        {items.length === 0 ? (
            <p className="text-xs text-slate-600 py-6 text-center">Run your first audit to see priority recommendations.</p>
        ) : (
            <div className="space-y-2">
                {items.map((p) => (
                    <div key={p.id} className="flex items-center justify-between gap-3 p-3 bg-black/30 border border-zinc-800">
                        <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2 mb-1">
                                <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5" style={{ color: CATEGORY_COLOR[p.category], background: `${CATEGORY_COLOR[p.category]}1a` }}>{p.category}</span>
                                <span className="text-[10px] text-slate-500">Impact {p.impactScore}</span>
                            </div>
                            <p className="text-xs font-semibold text-slate-200 truncate">{p.title}</p>
                            <p className="text-[10px] text-slate-500 truncate">{p.reason}</p>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                            <button onClick={() => onView(p.id)} className="p-1.5 text-slate-500 hover:text-white transition-colors" title="View"><Eye size={14} /></button>
                            <button onClick={() => onApprove(p.id)} className="p-1.5 text-slate-500 hover:text-emerald-400 transition-colors" title="Approve"><CheckCircle2 size={14} /></button>
                            <button onClick={() => onDismiss(p.id)} className="p-1.5 text-slate-500 hover:text-rose-400 transition-colors" title="Dismiss"><XCircle size={14} /></button>
                        </div>
                    </div>
                ))}
            </div>
        )}
    </Panel>
);