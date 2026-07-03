'use client';
import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
    Bell, CheckCheck, Loader2, AlertCircle, RefreshCw, TrendingUp, TrendingDown, CheckCircle2, Info, ArrowUpRight,
} from 'lucide-react';
import { getNotifications, markNotificationRead, markAllNotificationsRead, type SeoNotification } from '@/src/lib/seo';

const ICON: Record<SeoNotification['type'], React.ElementType> = {
    audit_complete: CheckCircle2,
    score_gain: TrendingUp,
    score_drop: TrendingDown,
    issue: AlertCircle,
    system: Info,
};

const SEV_COLOR: Record<SeoNotification['severity'], string> = {
    info: 'text-sky-400',
    success: 'text-emerald-400',
    warning: 'text-amber-400',
    critical: 'text-rose-400',
};

const projectId = (n: SeoNotification): string | undefined =>
    typeof n.project === 'string' ? n.project : n.project?._id;

const timeAgo = (iso: string) => {
    const s = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
    if (s < 60) return 'just now';
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    return `${Math.floor(s / 86400)}d ago`;
};

const NotificationPage = () => {
    const [items, setItems] = useState<SeoNotification[]>([]);
    const [unread, setUnread] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const load = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { notifications, unread } = await getNotifications();
            setItems(notifications);
            setUnread(unread);
        } catch {
            setError('Failed to load notifications.');
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => { load(); }, [load]);

    const readOne = async (n: SeoNotification) => {
        if (n.read) return;
        setItems((prev) => prev.map((x) => (x._id === n._id ? { ...x, read: true } : x)));
        setUnread((u) => Math.max(0, u - 1));
        try { await markNotificationRead(n._id); } catch { /* best-effort */ }
    };

    const readAll = async () => {
        setItems((prev) => prev.map((x) => ({ ...x, read: true })));
        setUnread(0);
        try { await markAllNotificationsRead(); } catch { /* best-effort */ }
    };

    return (
        <div className="flex-1 h-full min-h-0 flex flex-col bg-[#05070C] text-slate-300 font-sans p-6 md:p-10 overflow-hidden">
            <header className="flex items-center justify-between gap-4 pb-6 border-b border-slate-900 shrink-0">
                <div>
                    <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
                        Notifications <Bell size={18} className="text-lime-400" />
                        {unread > 0 && <span className="px-2 py-0.5 text-[10px] font-bold text-black bg-lime-400">{unread} new</span>}
                    </h1>
                    <p className="text-sm text-slate-500 mt-0.5">Audit results and score changes across your projects.</p>
                </div>
                <div className="flex items-center gap-2">
                    <button onClick={load} className="p-2 bg-zinc-900 border border-zinc-800 text-slate-400 hover:text-white hover:border-zinc-700 transition-colors" title="Refresh">
                        <RefreshCw size={15} />
                    </button>
                    {unread > 0 && (
                        <button onClick={readAll} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-300 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors">
                            <CheckCheck size={14} /> Mark all read
                        </button>
                    )}
                </div>
            </header>

            <div className="flex-1 min-h-0 overflow-y-auto scrollbar-theme pt-5">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24">
                        <Loader2 size={26} className="text-lime-400 animate-spin" />
                        <p className="text-sm text-slate-500 mt-3">Loading…</p>
                    </div>
                ) : error ? (
                    <div className="flex flex-col items-center justify-center py-24 text-center">
                        <AlertCircle size={26} className="text-rose-400" />
                        <p className="text-sm text-slate-400 mt-3">{error}</p>
                        <button onClick={load} className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-300 bg-zinc-900 border border-zinc-800 hover:border-zinc-700">
                            <RefreshCw size={13} /> Retry
                        </button>
                    </div>
                ) : items.length === 0 ? (
                    <div className="flex flex-col items-center justify-center py-24 text-center">
                        <div className="w-14 h-14 bg-zinc-900 border border-zinc-800 flex items-center justify-center text-slate-600 mb-4">
                            <Bell size={24} />
                        </div>
                        <h3 className="text-base font-bold text-white">You&apos;re all caught up</h3>
                        <p className="text-sm text-slate-500 max-w-sm mt-1.5">Run an audit on a project to start receiving notifications about its SEO health.</p>
                    </div>
                ) : (
                    <div className="space-y-2 max-w-3xl">
                        {items.map((n) => {
                            const Icon = ICON[n.type] ?? Info;
                            const pid = projectId(n);
                            const body = (
                                <div className={`flex items-start gap-3 p-4 border transition-colors ${n.read ? 'bg-zinc-950 border-zinc-900' : 'bg-lime-950/10 border-lime-900/30'} hover:border-zinc-700`}>
                                    <Icon size={18} className={`${SEV_COLOR[n.severity]} shrink-0 mt-0.5`} />
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-sm font-semibold text-slate-200">{n.title}</p>
                                            <span className="text-[10px] text-slate-600 shrink-0">{timeAgo(n.createdAt)}</span>
                                        </div>
                                        <p className="text-xs text-slate-500 mt-0.5">{n.message}</p>
                                        {pid && (
                                            <span className="inline-flex items-center gap-0.5 text-[10px] text-lime-500/80 mt-1.5 font-semibold">
                                                View report <ArrowUpRight size={10} />
                                            </span>
                                        )}
                                    </div>
                                    {!n.read && <span className="w-2 h-2 rounded-full bg-lime-400 shrink-0 mt-1.5" />}
                                </div>
                            );
                            return pid ? (
                                <Link key={n._id} href={`/dashboard/${pid}`} onClick={() => readOne(n)} className="block">{body}</Link>
                            ) : (
                                <button key={n._id} onClick={() => readOne(n)} className="block w-full text-left">{body}</button>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default NotificationPage;
