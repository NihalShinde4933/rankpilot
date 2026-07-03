'use client';
import React from 'react';
import { Loader2, AlertCircle, RefreshCw, PlayCircle } from 'lucide-react';
import { useProjectReport } from '@/src/context/ProjectReport.context';

/**
 * Handles the loading / error / no-audit states shared by every report page,
 * rendering children only once a report snapshot is available.
 */
const ReportGate = ({ children }: { children: React.ReactNode }) => {
    const { loading, error, audit, refresh, runNow, auditing } = useProjectReport();

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-24 text-center">
                <Loader2 size={28} className="text-lime-400 animate-spin" />
                <p className="text-sm text-slate-500 mt-4">Loading report…</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="flex flex-col items-center justify-center py-24 text-center">
                <AlertCircle size={28} className="text-rose-400" />
                <p className="text-sm text-slate-400 mt-4">{error}</p>
                <button onClick={refresh} className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-300 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors">
                    <RefreshCw size={13} /> Retry
                </button>
            </div>
        );
    }

    if (!audit) {
        return (
            <div className="flex flex-col items-center justify-center py-24 text-center">
                <div className="w-14 h-14 bg-zinc-900 border border-zinc-800 flex items-center justify-center text-lime-400 mb-4">
                    <PlayCircle size={26} />
                </div>
                <h3 className="text-base font-bold text-white">No audit yet</h3>
                <p className="text-sm text-slate-500 max-w-sm mt-1.5">Run your first audit to generate this project&apos;s SEO report.</p>
                <button onClick={runNow} disabled={auditing} className="mt-5 inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-black bg-lime-400 hover:bg-lime-500 disabled:opacity-60 transition-all">
                    {auditing ? <Loader2 size={15} className="animate-spin" /> : <PlayCircle size={15} />}
                    {auditing ? 'Running…' : 'Run first audit'}
                </button>
            </div>
        );
    }

    return <>{children}</>;
};

export default ReportGate;
