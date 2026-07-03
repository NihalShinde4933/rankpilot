'use client';
import React, { useState } from 'react';
import { AlertTriangle, AlertCircle, Info, ChevronDown } from 'lucide-react';
import type { Issue, Severity } from '@/src/lib/seo';

const META: Record<Severity, { color: string; bg: string; icon: React.ElementType; label: string }> = {
    critical: { color: 'text-rose-400', bg: 'border-rose-900/40 bg-rose-950/20', icon: AlertCircle, label: 'Critical' },
    warning: { color: 'text-amber-400', bg: 'border-amber-900/40 bg-amber-950/20', icon: AlertTriangle, label: 'Warning' },
    notice: { color: 'text-sky-400', bg: 'border-sky-900/40 bg-sky-950/20', icon: Info, label: 'Notice' },
};

const IssueRow = ({ issue }: { issue: Issue }) => {
    const [open, setOpen] = useState(false);
    const m = META[issue.severity];
    const Icon = m.icon;
    return (
        <div className={`border ${m.bg}`}>
            <button onClick={() => setOpen((o) => !o)} className="w-full flex items-center gap-3 p-3 text-left hover:bg-white/[0.02] transition-colors">
                <Icon size={16} className={`${m.color} shrink-0`} />
                <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-slate-200 truncate">{issue.title}</p>
                </div>
                <span className={`text-[9px] font-bold uppercase tracking-wider ${m.color} shrink-0`}>{m.label}</span>
                <ChevronDown size={14} className={`text-slate-600 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            {open && (
                <div className="px-3 pb-3 pl-10 space-y-2">
                    {issue.description && <p className="text-xs text-slate-400 leading-relaxed">{issue.description}</p>}
                    {issue.howToFix && (
                        <div className="text-xs text-slate-300 bg-black/30 border border-zinc-800 p-2.5">
                            <span className="font-bold text-lime-400">Fix: </span>{issue.howToFix}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

/** Severity-coded, expandable list of issues with fixes. */
const IssuesList = ({ issues, limit }: { issues: Issue[]; limit?: number }) => {
    const shown = limit ? issues.slice(0, limit) : issues;
    if (shown.length === 0) {
        return (
            <div className="border border-emerald-900/40 bg-emerald-950/20 p-4 text-sm text-emerald-400 flex items-center gap-2">
                <Info size={15} /> No issues detected in this category. 🎉
            </div>
        );
    }
    return <div className="space-y-2">{shown.map((i) => <IssueRow key={i.id} issue={i} />)}</div>;
};

export default IssuesList;
