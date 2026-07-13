'use client';
import React, { useEffect, useState } from 'react';
import { Swords, Plus, Trash2, Mail, TrendingUp, Award } from 'lucide-react';
import { useParams } from 'next/navigation';
import {
    getCompetitorAnalysis, addCompetitor, removeCompetitor,
    type CompetitorAnalysisData,
} from '@/src/lib/seo';
import ReportGate from '@/app/components/dashboard/ReportGate';
import Panel from '@/app/components/charts/Panel';
import MetricCard from '@/app/components/charts/MetricCard';
import { SubTabBar, type SubTabItem } from '@/app/components/projects/SubTabBar';
import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { formatMetric } from '@/src/lib/api';

const COLORS = ['#a3e635', '#38bdf8', '#f59e0b', '#a78bfa', '#f43f5e', '#22c55e'];

type SubTab = 'overview' | 'backlinks' | 'opportunities';
const SUBTABS: SubTabItem<SubTab>[] = [
    { key: 'overview', label: 'Overview', icon: Award },
    { key: 'backlinks', label: 'Backlink Comparison', icon: TrendingUp },
    { key: 'opportunities', label: 'Opportunities', icon: Mail },
];

const OverviewTab = ({ data }: { data: CompetitorAnalysisData }) => (
    <div className="space-y-6">
        <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
                <thead>
                    <tr className="text-slate-500 border-b border-zinc-800">
                        <th className="py-2 pr-4 font-bold uppercase tracking-wider text-[10px]">Domain</th>
                        <th className="py-2 px-3 font-bold uppercase tracking-wider text-[10px]">Authority</th>
                        <th className="py-2 px-3 font-bold uppercase tracking-wider text-[10px]">Referring Domains</th>
                        <th className="py-2 px-3 font-bold uppercase tracking-wider text-[10px]">Organic Traffic</th>
                        <th className="py-2 pl-3 font-bold uppercase tracking-wider text-[10px]">Organic Keywords</th>
                    </tr>
                </thead>
                <tbody>
                    {data.overview.map((row, i) => (
                        <tr key={row.domain} className={`border-b border-zinc-900 ${row.domain === 'You' ? 'bg-lime-400/5' : ''}`}>
                            <td className="py-2.5 pr-4 font-semibold" style={{ color: row.domain === 'You' ? '#a3e635' : '#e2e8f0' }}>{row.domain}</td>
                            <td className="py-2.5 px-3 text-slate-300">{row.authorityScore ?? '—'}</td>
                            <td className="py-2.5 px-3 text-slate-300">{row.referringDomains != null ? formatMetric(row.referringDomains) : '—'}</td>
                            <td className="py-2.5 px-3 text-slate-300">{row.organicTraffic != null ? formatMetric(row.organicTraffic) : '—'}</td>
                            <td className="py-2.5 pl-3 text-slate-300">{row.organicKeywords != null ? formatMetric(row.organicKeywords) : '—'}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);

const BacklinksTab = ({ data }: { data: CompetitorAnalysisData }) => {
    if (data.trends.length === 0 || data.trends.every((t) => t.series.length === 0)) {
        return <p className="text-xs text-slate-600 py-8 text-center">No trend data yet — check back after a few scheduled audits.</p>;
    }

    // Merge all competitors' series by date for a single multi-line chart.
    const dateMap = new Map<string, any>();
    data.trends.forEach((t) => {
        t.series.forEach((p) => {
            const key = new Date(p.date).toLocaleDateString();
            if (!dateMap.has(key)) dateMap.set(key, { date: key });
            dateMap.get(key)[t.domain] = p.authorityScore;
        });
    });
    const merged = Array.from(dateMap.values());

    return (
        <ResponsiveContainer width="100%" height={320}>
            <LineChart data={merged}>
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 10, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#0a0a0a', border: '1px solid #27272a', fontSize: 11 }} />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                {data.trends.map((t, i) => (
                    <Line key={t.domain} type="monotone" dataKey={t.domain} stroke={COLORS[i % COLORS.length]} strokeWidth={2} dot={false} />
                ))}
            </LineChart>
        </ResponsiveContainer>
    );
};

const OpportunitiesTab = ({ data }: { data: CompetitorAnalysisData }) => (
    <div className="space-y-2">
        {data.opportunities.length === 0 ? (
            <p className="text-xs text-slate-600 py-8 text-center">No backlink-loss opportunities detected yet.</p>
        ) : (
            <table className="w-full text-left text-xs">
                <thead>
                    <tr className="text-slate-500 border-b border-zinc-800">
                        <th className="py-2 pr-4 font-bold uppercase tracking-wider text-[10px]">Competitor</th>
                        <th className="py-2 px-3 font-bold uppercase tracking-wider text-[10px]">Lost Link From</th>
                        <th className="py-2 px-3 font-bold uppercase tracking-wider text-[10px]">Authority</th>
                        <th className="py-2 px-3 font-bold uppercase tracking-wider text-[10px]">Detected</th>
                        <th className="py-2 pl-3 font-bold uppercase tracking-wider text-[10px]">Outreach</th>
                    </tr>
                </thead>
                <tbody>
                    {data.opportunities.map((o) => (
                        <tr key={o.id} className="border-b border-zinc-900 hover:bg-white/[0.02]">
                            <td className="py-2.5 pr-4 text-slate-200 font-medium">{o.competitorDomain}</td>
                            <td className="py-2.5 px-3 text-slate-400">{o.sourceDomain}</td>
                            <td className="py-2.5 px-3 font-bold" style={{ color: o.sourceAuthority >= 70 ? '#22c55e' : '#f59e0b' }}>{o.sourceAuthority}</td>
                            <td className="py-2.5 px-3 text-slate-500">{new Date(o.detectedAt).toLocaleDateString()}</td>
                            <td className="py-2.5 pl-3">
                                <a href={o.contactUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-lime-400 hover:underline font-semibold">
                                    <Mail size={11} /> Contact
                                </a>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        )}
    </div>
);

const CompetitorAnalysisBody = () => {
    const params = useParams();
    const projectId = params.projectid as string;
    const [data, setData] = useState<CompetitorAnalysisData | null>(null);
    const [loading, setLoading] = useState(true);
    const [tab, setTab] = useState<SubTab>('overview');
    const [newDomain, setNewDomain] = useState('');
    const [adding, setAdding] = useState(false);

    const load = () => {
        setLoading(true);
        getCompetitorAnalysis(projectId, 'US', 'en').then(setData).finally(() => setLoading(false));
    };

    useEffect(() => { load(); }, [projectId]);

    const handleAdd = async () => {
        if (!newDomain.trim()) return;
        setAdding(true);
        try {
            await addCompetitor(projectId, newDomain.trim());
            setNewDomain('');
            load();
        } catch (e) {
            console.error(e);
        } finally {
            setAdding(false);
        }
    };

    const handleRemove = async (domain: string) => {
        await removeCompetitor(projectId, domain);
        load();
    };

    if (loading) return <div className="py-24 text-center text-sm text-slate-500">Loading competitor analysis…</div>;

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto animate-in fade-in duration-300">
            <div className="flex items-center justify-between">
                <h1 className="text-lg font-black text-white flex items-center gap-2"><Swords size={18} className="text-lime-400" /> Competitor Analysis</h1>
            </div>

            <Panel title="Tracked Competitors" subtitle={`${data?.competitorCount ?? 0}/5 tracked`}>
                <div className="flex flex-wrap gap-2 mb-3">
                    {data?.overview.filter((r) => r.domain !== 'You').map((r) => (
                        <span key={r.domain} className="inline-flex items-center gap-2 px-3 py-1.5 bg-zinc-900 border border-zinc-800 text-xs text-slate-300">
                            {r.domain}
                            <button onClick={() => handleRemove(r.domain)} className="text-slate-600 hover:text-rose-400 transition-colors"><Trash2 size={11} /></button>
                        </span>
                    ))}
                </div>
                <div className="flex gap-2">
                    <input
                        value={newDomain}
                        onChange={(e) => setNewDomain(e.target.value)}
                        placeholder="competitor.com"
                        className="flex-1 bg-black/40 border border-zinc-800 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-lime-400 transition-colors"
                    />
                    <button
                        onClick={handleAdd}
                        disabled={adding || (data?.competitorCount ?? 0) >= 5}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-bold text-black bg-lime-400 hover:bg-lime-500 disabled:opacity-50 transition-colors"
                    >
                        <Plus size={13} /> Add
                    </button>
                </div>
            </Panel>

            <SubTabBar tabs={SUBTABS} active={tab} onChange={setTab} />

            <Panel title={SUBTABS.find((t) => t.key === tab)?.label ?? ''}>
                {data && tab === 'overview' && <OverviewTab data={data} />}
                {data && tab === 'backlinks' && <BacklinksTab data={data} />}
                {data && tab === 'opportunities' && <OpportunitiesTab data={data} />}
            </Panel>
        </div>
    );
};

const CompetitorAnalysisPage = () => (
    <ReportGate>
        <CompetitorAnalysisBody />
    </ReportGate>
);

export default CompetitorAnalysisPage;