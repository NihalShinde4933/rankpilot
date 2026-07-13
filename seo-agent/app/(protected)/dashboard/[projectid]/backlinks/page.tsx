'use client';
import React from 'react';
import { Link2, Globe, GraduationCap, ExternalLink, Mail } from 'lucide-react';
import { useProjectReport } from '@/src/context/ProjectReport.context';
import ReportGate from '../../../../components/dashboard/ReportGate';
import Panel from '../../../../components/charts/Panel';
import ScoreGauge from '../../../../components/charts/ScoreGauge';
import BreakdownDonut from '../../../../components/charts/BreakdownDonut';
import MetricCard from '../../../../components/charts/MetricCard';
import SummaryPanel from '../../../../components/charts/SummaryPanel';
import { formatMetricSafe } from '../_shared';

const BacklinksBody = () => {
    const { audit } = useProjectReport();
    if (!audit) return null;
    const b = audit.backlinks;

    const followSplit = [
        { name: 'Dofollow', value: b.dofollowPct },
        { name: 'Nofollow', value: b.nofollowPct },
    ];

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto animate-in fade-in duration-300">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <MetricCard label="Total Backlinks" value={formatMetricSafe(b.total)} icon={<Link2 size={15} />} />
                <MetricCard label="Referring Domains" value={formatMetricSafe(b.referringDomains)} icon={<Globe size={15} />} accent="#38bdf8" />
                <MetricCard label=".edu / .gov Links" value={b.eduGovCount} icon={<GraduationCap size={15} />} accent="#a78bfa" />
                <MetricCard label="Dofollow" value={`${b.dofollowPct}%`} accent="#22c55e" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <Panel title="Domain Strength" source={audit.sources?.backlinks} className="flex flex-col items-center justify-center">
                    <ScoreGauge score={b.domainStrength} />
                </Panel>
                <Panel title="Page Strength" source={audit.sources?.backlinks} className="flex flex-col items-center justify-center">
                    <ScoreGauge score={b.pageStrength} />
                </Panel>
                <Panel title="Dofollow / Nofollow" source={audit.sources?.backlinks} className="flex flex-col items-center justify-center">
                    <BreakdownDonut data={followSplit} colors={['#a3e635', '#64748b']} height={200} />
                </Panel>
            </div>

            <Panel title="Top Backlinks" subtitle="Highest-authority domains linking to you" source={audit.sources?.backlinks}>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                        <thead>
                            <tr className="text-slate-500 border-b border-zinc-800">
                                <th className="py-2 pr-4 font-bold uppercase tracking-wider text-[10px]">Source Domain</th>
                                <th className="py-2 px-4 font-bold uppercase tracking-wider text-[10px]">Authority</th>
                                <th className="py-2 px-4 font-bold uppercase tracking-wider text-[10px]">Type</th>
                                <th className="py-2 pl-4 font-bold uppercase tracking-wider text-[10px]">Anchor</th>
                            </tr>
                        </thead>
                        <tbody>
                            {b.topLinks.map((l, i) => (
                                <tr key={i} className="border-b border-zinc-900 hover:bg-white/[0.02]">
                                    <td className="py-2.5 pr-4 text-slate-200 font-medium">{l.sourceDomain}</td>
                                    <td className="py-2.5 px-4"><span className="font-bold" style={{ color: l.authority >= 70 ? '#22c55e' : l.authority >= 50 ? '#f59e0b' : '#f43f5e' }}>{l.authority}</span></td>
                                    <td className="py-2.5 px-4">
                                        <span className={`text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5 ${l.type === 'dofollow' ? 'text-emerald-400 bg-emerald-950/40' : 'text-slate-400 bg-zinc-900'}`}>{l.type}</span>
                                    </td>
                                    <td className="py-2.5 pl-4 text-slate-500 italic truncate max-w-[160px]">&ldquo;{l.anchor}&rdquo;</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Panel>

            <Panel title="Competitor Link Leakage Matrix" subtitle="Broken competitor links = your outreach opportunities" source={audit.sources?.backlinks} action={<ExternalLink size={16} className="text-slate-500" />}>
                {b.competitorLeakage.length === 0 ? (
                    <p className="text-xs text-slate-600">No leakage opportunities detected.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                            <thead>
                                <tr className="text-slate-500 border-b border-zinc-800">
                                    <th className="py-2 pr-4 font-bold uppercase tracking-wider text-[10px]">Competitor</th>
                                    <th className="py-2 px-4 font-bold uppercase tracking-wider text-[10px]">Broken URL</th>
                                    <th className="py-2 px-4 font-bold uppercase tracking-wider text-[10px]">Linking Domain</th>
                                    <th className="py-2 pl-4 font-bold uppercase tracking-wider text-[10px]">Outreach</th>
                                </tr>
                            </thead>
                            <tbody>
                                {b.competitorLeakage.map((l, i) => (
                                    <tr key={i} className="border-b border-zinc-900 hover:bg-white/[0.02]">
                                        <td className="py-2.5 pr-4 text-slate-200 font-medium">{l.competitor}</td>
                                        <td className="py-2.5 px-4 text-slate-500 truncate max-w-[220px]">{l.brokenUrl}</td>
                                        <td className="py-2.5 px-4 text-slate-400">{l.linkingDomain} <span className="text-slate-600">(DA {l.authority})</span></td>
                                        <td className="py-2.5 pl-4">
                                            <a href={l.contactUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-lime-400 hover:underline font-semibold">
                                                <Mail size={11} /> Contact
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </Panel>

            <SummaryPanel
                title="What backlinks mean for rankings"
                meaning={`Backlinks are votes of confidence — you have ${formatMetricSafe(b.total)} links from ${formatMetricSafe(b.referringDomains)} domains, with a domain strength of ${b.domainStrength}/100. Dofollow links (${b.dofollowPct}%) pass ranking authority; .edu/.gov links carry extra trust. The leakage matrix finds broken links on competitors' backlink sources — reach out and offer your page as the replacement.`}
                improvements={[
                    'Pursue the competitor link-leakage opportunities above — broken-link outreach has a high success rate.',
                    'Earn links from high-authority, topically-relevant domains rather than chasing volume.',
                    'Create link-worthy assets (original data, tools, guides) that naturally attract references.',
                    'Disavow spammy links and diversify anchor text to keep the profile natural.',
                ]}
            />
        </div>
    );
};

const BacklinksPage = () => (
    <ReportGate>
        <BacklinksBody />
    </ReportGate>
);

export default BacklinksPage;
