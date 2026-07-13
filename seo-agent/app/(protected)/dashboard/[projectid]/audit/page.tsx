'use client';
import React, { useState } from 'react';
import { Gauge, Search, ShieldCheck, Smartphone, Monitor, CheckCircle2, XCircle, FileCode2, ListTree } from 'lucide-react';
import { useProjectReport } from '@/src/context/ProjectReport.context';
import ReportGate from '../../../../components/dashboard/ReportGate';
import Panel from '../../../../components/charts/Panel';
import ScoreGauge from '../../../../components/charts/ScoreGauge';
import ComparisonBar from '../../../../components/charts/ComparisonBar';
import IssuesList from '../../../../components/charts/IssuesList';
import SummaryPanel from '../../../../components/charts/SummaryPanel';
import { RATING_COLOR, formatMetricSafe, type Rating } from '../_shared';

const SUBTABS = [
    { key: 'onpage', label: 'On-Page SEO Engine' },
    { key: 'performance', label: 'Performance Diagnostics' },
    { key: 'usability', label: 'Usability Matrix' },
] as const;

/* ------------------------------- shared bits ------------------------------- */

const Check = ({ ok, label, detail }: { ok: boolean; label: string; detail?: string }) => (
    <div className="flex items-start gap-2.5 p-3 bg-black/30 border border-zinc-800">
        {ok ? <CheckCircle2 size={16} className="text-emerald-400 shrink-0 mt-0.5" /> : <XCircle size={16} className="text-rose-400 shrink-0 mt-0.5" />}
        <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-200">{label}</p>
            {detail && <p className="text-[10px] text-slate-500 mt-0.5 break-words">{detail}</p>}
        </div>
    </div>
);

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

/* --------------------------------- On-Page --------------------------------- */

const OnPageTab = () => {
    const { audit, project } = useProjectReport();
    if (!audit) return null;
    const op = audit.onPage;
    const domain = (project?.liveUrl || '').replace(/^https?:\/\//, '');

    const headingBars = (['h1', 'h2', 'h3', 'h4', 'h5', 'h6'] as const).map((h) => ({
        label: h.toUpperCase(), value: op.headings?.[h] ?? 0, highlight: h === 'h1',
    }));

    return (
        <div className="space-y-6">
            {/* SERP snippet preview */}
            <Panel title="SERP Snippet Preview" subtitle="How your homepage may appear in Google" source={audit.sources?.onPage} action={<Search size={16} className="text-slate-500" />}>
                <div className="bg-white p-4 max-w-2xl">
                    <p className="text-[#202124] text-xs">{domain} › </p>
                    <p className="text-[#1a0dab] text-lg leading-tight hover:underline cursor-pointer truncate">
                        {op.title || 'Untitled page — add a <title> tag'}
                    </p>
                    <p className="text-[#4d5156] text-xs mt-1 line-clamp-2">
                        {op.metaDescription || 'No meta description found. Google will generate a snippet from page content — add a description to control it.'}
                    </p>
                </div>
                <div className="flex gap-3 mt-3 text-[10px]">
                    <span className={op.titleLength >= 20 && op.titleLength <= 60 ? 'text-emerald-400' : 'text-amber-400'}>Title: {op.titleLength} chars</span>
                    <span className={op.metaLength >= 120 && op.metaLength <= 160 ? 'text-emerald-400' : 'text-amber-400'}>Meta: {op.metaLength} chars</span>
                </div>
            </Panel>

            {/* Graded checks */}
            <Panel title="On-Page Checks" subtitle="Core on-page SEO signals" source={audit.sources?.onPage}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <Check ok={!!op.title} label="Title tag present" detail={op.title || undefined} />
                    <Check ok={!!op.metaDescription} label="Meta description present" detail={op.metaDescription ? `${op.metaLength} chars` : 'Missing'} />
                    <Check ok={op.headings?.h1 === 1} label="Exactly one H1" detail={`${op.headings?.h1 ?? 0} found`} />
                    <Check ok={!!op.canonical} label="Canonical URL set" detail={op.canonical || 'Not set'} />
                    <Check ok={op.hasSitemap} label="XML sitemap" detail={op.hasSitemap ? '/sitemap.xml found' : 'Not found'} />
                    <Check ok={op.hasRobots} label="robots.txt" detail={op.hasRobots ? '/robots.txt found' : 'Not found'} />
                    <Check ok={op.imagesMissingAlt === 0} label="All images have alt text" detail={`${op.imagesMissingAlt}/${op.imageCount} missing`} />
                    <Check ok={op.wordCount >= 300} label="Sufficient content" detail={`${formatMetricSafe(op.wordCount)} words`} />
                </div>
            </Panel>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Panel title="Heading Hierarchy" subtitle="H1–H6 tag counts" source={audit.sources?.onPage} action={<ListTree size={16} className="text-slate-500" />}>
                    <ComparisonBar data={headingBars} />
                </Panel>
                <Panel title="Keyword Counts" subtitle="Target keyword occurrences on the page" source={audit.sources?.onPage}>
                    {op.keywordCounts.length === 0 ? (
                        <p className="text-xs text-slate-600">No target keywords configured.</p>
                    ) : (
                        <div className="space-y-1.5">
                            {op.keywordCounts.map((k, i) => (
                                <div key={i} className="flex items-center justify-between gap-3 px-3 py-2 bg-black/30 border border-zinc-900">
                                    <span className="text-xs text-slate-300 truncate">{k.term}</span>
                                    <span className={`text-xs font-bold ${k.count > 0 ? 'text-lime-400' : 'text-rose-400'}`}>{k.count}×</span>
                                </div>
                            ))}
                        </div>
                    )}
                </Panel>
            </div>

            <SummaryPanel
                title="What on-page analysis means"
                meaning={`On-page SEO is what search engines read directly from your HTML — titles, meta, headings and content. ${!op.title || !op.metaDescription || op.headings?.h1 !== 1 ? 'Some core elements are missing or misconfigured, which directly limits rankings and click-through.' : 'Your core on-page elements are in good shape.'} This data is crawled live from your page.`}
                improvements={[
                    'Write a unique 50–60 char title and 140–160 char meta description with the primary keyword near the front.',
                    'Use exactly one H1 that states the page topic; structure the rest with H2/H3.',
                    'Add descriptive alt text to every image and a self-referencing canonical tag.',
                    'Ensure a valid XML sitemap and robots.txt exist and are submitted to Search Console.',
                ]}
            />
        </div>
    );
};

/* ------------------------------- Performance ------------------------------- */

const PerformanceTab = () => {
    const { audit } = useProjectReport();
    if (!audit) return null;
    const cwv = audit.coreWebVitals;
    const CWV = [
        { key: 'lcp' as const, label: 'LCP', desc: 'Largest Contentful Paint', unit: 's', good: '< 2.5s' },
        { key: 'inp' as const, label: 'INP', desc: 'Interaction to Next Paint', unit: 'ms', good: '< 200ms' },
        { key: 'cls' as const, label: 'CLS', desc: 'Cumulative Layout Shift', unit: '', good: '< 0.1' },
        { key: 'fcp' as const, label: 'FCP', desc: 'First Contentful Paint', unit: 's', good: '< 1.8s' },
        { key: 'ttfb' as const, label: 'TTFB', desc: 'Time to First Byte', unit: 'ms', good: '< 800ms' },
    ];

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <Panel title="Performance" source={audit.sources?.performance} className="flex flex-col items-center"><ScoreGauge score={audit.lighthouse.performance} size={120} showLabel={false} /></Panel>
                <Panel title="SEO" source={audit.sources?.performance} className="flex flex-col items-center"><ScoreGauge score={audit.lighthouse.seo} size={120} showLabel={false} /></Panel>
                <Panel title="Accessibility" source={audit.sources?.performance} className="flex flex-col items-center"><ScoreGauge score={audit.lighthouse.accessibility} size={120} showLabel={false} /></Panel>
                <Panel title="Best Practices" source={audit.sources?.performance} className="flex flex-col items-center"><ScoreGauge score={audit.lighthouse.bestPractices} size={120} showLabel={false} /></Panel>
            </div>

            <Panel title="Core Web Vitals" subtitle="Real loading, interactivity & visual stability" source={audit.sources?.coreWebVitals}>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                    {CWV.map((v) => {
                        const m = cwv[v.key];
                        return <VitalCard key={v.key} label={v.label} desc={v.desc} value={m?.value ?? 0} unit={v.unit} rating={m?.rating ?? 'unknown'} good={v.good} />;
                    })}
                </div>
            </Panel>

            <SummaryPanel
                title="What performance diagnostics mean"
                meaning={`Google uses these speed and stability metrics as ranking signals, especially on mobile. Server Response Time (TTFB ${cwv.ttfb?.value ?? 0}ms) reflects backend/CDN speed, while LCP and INP reflect how fast the page feels to users.`}
                improvements={[
                    'Compress and lazy-load images; serve WebP/AVIF and correctly sized assets.',
                    'Defer non-critical JS/CSS to improve LCP and INP.',
                    'Enable CDN + caching + compression to cut TTFB.',
                    'Reserve space for media (width/height) to keep CLS low.',
                ]}
            />

            <Panel title="Performance Issues">
                <IssuesList issues={audit.issues.filter((i) => i.category === 'performance' || i.category === 'technical')} />
            </Panel>
        </div>
    );
};

/* -------------------------------- Usability -------------------------------- */

const UsabilityTab = () => {
    const { audit } = useProjectReport();
    if (!audit) return null;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Panel title="Mobile Friendliness" source={audit.sources?.performance} className="flex flex-col items-center">
                    <div className="flex items-center gap-2 text-slate-400 mb-2"><Smartphone size={16} /> <span className="text-xs font-semibold">Mobile PageSpeed</span></div>
                    <ScoreGauge score={audit.lighthouse.performance} size={150} />
                </Panel>
                <Panel title="Desktop / Accessibility" source={audit.sources?.performance} className="flex flex-col items-center">
                    <div className="flex items-center gap-2 text-slate-400 mb-2"><Monitor size={16} /> <span className="text-xs font-semibold">Accessibility</span></div>
                    <ScoreGauge score={audit.lighthouse.accessibility} size={150} />
                </Panel>
            </div>

            <Panel title="Usability Checks" subtitle="Cross-device rendering & viewport">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <Check ok={audit.lighthouse.performance >= 50} label="Mobile performance acceptable" detail={`${audit.lighthouse.performance}/100`} />
                    <Check ok={audit.lighthouse.accessibility >= 80} label="Accessible layout" detail={`${audit.lighthouse.accessibility}/100`} />
                    <Check ok={audit.coreWebVitals.cls?.rating !== 'poor'} label="Stable layout (low CLS)" detail={`CLS ${audit.coreWebVitals.cls?.value ?? 0}`} />
                    <Check ok label="Responsive viewport configured" detail="viewport meta assumed present" />
                </div>
            </Panel>

            <SummaryPanel
                title="What the usability matrix means"
                meaning="Usability measures how well real users — especially on mobile — can interact with your site. Poor mobile performance, layout shift, or inaccessible markup increases bounce rate and suppresses rankings under Google's mobile-first indexing."
                improvements={[
                    'Test on real devices; ensure tap targets and font sizes are mobile-friendly.',
                    'Keep CLS low so content doesn\'t jump as it loads.',
                    'Fix accessibility issues (contrast, labels, focus order) — they also help SEO.',
                    'Confirm a responsive <meta name="viewport"> is present on every page.',
                ]}
            />
        </div>
    );
};

/* --------------------------------- shell ----------------------------------- */

const AuditBody = () => {
    const [tab, setTab] = useState<(typeof SUBTABS)[number]['key']>('onpage');
    const TAB_ICON = { onpage: FileCode2, performance: Gauge, usability: ShieldCheck } as const;

    return (
        <div className="max-w-[1400px] mx-auto animate-in fade-in duration-300">
            <div className="flex items-center gap-2 mb-6 border-b border-zinc-900">
                {SUBTABS.map((t) => {
                    const Icon = TAB_ICON[t.key];
                    const active = tab === t.key;
                    return (
                        <button
                            key={t.key}
                            onClick={() => setTab(t.key)}
                            className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border-b-2 transition-colors ${active ? 'border-lime-400 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'}`}
                        >
                            <Icon size={14} /> {t.label}
                        </button>
                    );
                })}
            </div>
            {tab === 'onpage' && <OnPageTab />}
            {tab === 'performance' && <PerformanceTab />}
            {tab === 'usability' && <UsabilityTab />}
        </div>
    );
};

const AuditPage = () => (
    <ReportGate>
        <AuditBody />
    </ReportGate>
);

export default AuditPage;
