'use client';
import React from 'react';
import { Gauge, Search, Accessibility, ShieldCheck } from 'lucide-react';
import { useProjectReport } from '@/src/context/ProjectReport.context';
import ReportGate from '../../../../components/dashboard/ReportGate';
import Panel from '../../../../components/charts/Panel';
import ScoreGauge from '../../../../components/charts/ScoreGauge';
import IssuesList from '../../../../components/charts/IssuesList';
import SummaryPanel from '../../../../components/charts/SummaryPanel';
import { RATING_COLOR, type Rating } from '../_shared';

const CWV = [
    { key: 'lcp', label: 'LCP', desc: 'Largest Contentful Paint', unit: 's', good: '< 2.5s' },
    { key: 'inp', label: 'INP', desc: 'Interaction to Next Paint', unit: 'ms', good: '< 200ms' },
    { key: 'cls', label: 'CLS', desc: 'Cumulative Layout Shift', unit: '', good: '< 0.1' },
    { key: 'fcp', label: 'FCP', desc: 'First Contentful Paint', unit: 's', good: '< 1.8s' },
    { key: 'ttfb', label: 'TTFB', desc: 'Time to First Byte', unit: 'ms', good: '< 800ms' },
] as const;

const VitalCard = ({ label, desc, value, unit, rating, good }: { label: string; desc: string; value: number; unit: string; rating: Rating; good: string }) => {
    const color = RATING_COLOR[rating];
    return (
        <div className="bg-black/30 border border-zinc-800 p-4 flex flex-col gap-1.5" style={{ borderTopColor: color, borderTopWidth: 2 }}>
            <div className="flex items-center justify-between">
                <span className="text-xs font-black text-white">{label}</span>
                <span className="text-[9px] font-bold uppercase tracking-wider px-1.5 py-0.5" style={{ color, background: `${color}1a` }}>
                    {rating === 'unknown' ? 'n/a' : rating.replace('-', ' ')}
                </span>
            </div>
            <span className="text-2xl font-black" style={{ color }}>{value}{unit}</span>
            <span className="text-[10px] text-slate-500">{desc}</span>
            <span className="text-[10px] text-slate-600">Target {good}</span>
        </div>
    );
};

const TechnicalBody = () => {
    const { audit } = useProjectReport();
    if (!audit) return null;
    const lh = audit.lighthouse;
    const cwvSource = audit.sources?.coreWebVitals;

    const poorVitals = CWV.filter((v) => audit.coreWebVitals[v.key]?.rating === 'poor').length;
    const techIssues = audit.issues.filter((i) => i.category === 'technical' || i.category === 'performance' || i.category === 'onPage');

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto animate-in fade-in duration-300">
            {/* Lighthouse gauges */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {[
                    { label: 'Performance', value: lh.performance, icon: Gauge },
                    { label: 'SEO', value: lh.seo, icon: Search },
                    { label: 'Accessibility', value: lh.accessibility, icon: Accessibility },
                    { label: 'Best Practices', value: lh.bestPractices, icon: ShieldCheck },
                ].map((g) => (
                    <Panel key={g.label} title={g.label} source={audit.sources?.performance} className="flex flex-col items-center">
                        <ScoreGauge score={g.value} size={130} showLabel={false} />
                    </Panel>
                ))}
            </div>

            {/* Core Web Vitals */}
            <Panel title="Core Web Vitals" subtitle="Real-user & lab metrics from Google PageSpeed Insights" source={cwvSource}>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {CWV.map((v) => {
                        const m = audit.coreWebVitals[v.key];
                        return <VitalCard key={v.key} label={v.label} desc={v.desc} value={m?.value ?? 0} unit={v.unit} rating={m?.rating ?? 'unknown'} good={v.good} />;
                    })}
                </div>
            </Panel>

            <SummaryPanel
                title="What Core Web Vitals mean"
                meaning={`Core Web Vitals measure real loading, interactivity and visual stability — Google uses them as ranking signals. ${poorVitals > 0 ? `${poorVitals} of your vitals are rated "poor", which can actively suppress rankings on mobile.` : 'Your vitals are largely in good shape, which supports strong mobile rankings.'} Lighthouse scores above reflect performance, SEO best-practice, accessibility and web standards compliance.`}
                improvements={[
                    'Compress and lazy-load images; serve modern formats (WebP/AVIF) and correctly sized assets.',
                    'Eliminate render-blocking CSS/JS and defer non-critical scripts to improve LCP and INP.',
                    'Reserve space for images/embeds (width & height attributes) to keep CLS low.',
                    'Use a CDN and enable caching/compression to cut TTFB.',
                ]}
            />

            <Panel title="Technical Issues" subtitle="Detected problems, most impactful first">
                <IssuesList issues={techIssues} />
            </Panel>
        </div>
    );
};

const TechnicalSeoPage = () => (
    <ReportGate>
        <TechnicalBody />
    </ReportGate>
);

export default TechnicalSeoPage;
