'use client';
import React, { useEffect, useState } from 'react';
import { Users, Eye, MousePointerClick, Percent } from 'lucide-react';
import { useProjectReport } from '@/src/context/ProjectReport.context';
import ReportGate from '../../../../components/dashboard/ReportGate';
import Panel from '../../../../components/charts/Panel';
import TrendChart from '../../../../components/charts/TrendChart';
import BreakdownDonut from '../../../../components/charts/BreakdownDonut';
import MetricCard from '../../../../components/charts/MetricCard';
import SummaryPanel from '../../../../components/charts/SummaryPanel';
import { getHistory, formatMetricSafe, type HistoryPoint } from '../_shared';

const TrafficBody = () => {
    const { projectId, audit } = useProjectReport();
    const [visits, setVisits] = useState<HistoryPoint[]>([]);
    const [ctr, setCtr] = useState<HistoryPoint[]>([]);

    useEffect(() => {
        getHistory(projectId, 'traffic.visits').then(setVisits).catch(() => {});
        getHistory(projectId, 'traffic.ctr').then(setCtr).catch(() => {});
    }, [projectId, audit?._id]);

    if (!audit) return null;
    const t = audit.traffic;

    const sources = [
        { name: 'Organic', value: t.sources.organic },
        { name: 'Direct', value: t.sources.direct },
        { name: 'Referral', value: t.sources.referral },
        { name: 'Social', value: t.sources.social },
        { name: 'Paid', value: t.sources.paid },
    ];
    const devices = [
        { name: 'Mobile', value: t.devices.mobile },
        { name: 'Desktop', value: t.devices.desktop },
        { name: 'Tablet', value: t.devices.tablet },
    ];

    return (
        <div className="space-y-6 max-w-[1400px] mx-auto animate-in fade-in duration-300">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <MetricCard label="Visits" value={formatMetricSafe(t.visits)} icon={<Users size={15} />} />
                <MetricCard label="Impressions" value={formatMetricSafe(t.impressions)} icon={<Eye size={15} />} accent="#38bdf8" />
                <MetricCard label="Clicks" value={formatMetricSafe(t.clicks)} icon={<MousePointerClick size={15} />} accent="#a78bfa" />
                <MetricCard label="CTR" value={`${t.ctr}%`} icon={<Percent size={15} />} accent="#22c55e" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Panel title="Visits Trend" subtitle="Estimated organic visits over time" source={audit.sources?.traffic}>
                    <TrendChart data={visits} color="#a3e635" valueFormatter={formatMetricSafe} />
                </Panel>
                <Panel title="Click-Through Rate" subtitle="CTR % across audits" source={audit.sources?.traffic}>
                    <TrendChart data={ctr} color="#38bdf8" valueFormatter={(v) => `${v}%`} />
                </Panel>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Panel title="Traffic Sources" subtitle="Where visitors come from" source={audit.sources?.traffic}>
                    <BreakdownDonut data={sources} />
                </Panel>
                <Panel title="Device Split" subtitle="Sessions by device" source={audit.sources?.traffic}>
                    <BreakdownDonut data={devices} colors={['#a3e635', '#38bdf8', '#f59e0b']} />
                </Panel>
            </div>

            <SummaryPanel
                title="What your traffic mix means"
                meaning={`You're pulling roughly ${formatMetricSafe(t.visits)} visits from ${formatMetricSafe(t.impressions)} impressions at a ${t.ctr}% CTR, ranking around position #${t.avgPosition}. Organic makes up ${t.sources.organic}% of traffic and ${t.devices.mobile}% of sessions are mobile — so mobile experience and organic rankings are your biggest levers.`}
                improvements={[
                    'Improve titles & meta descriptions on high-impression, low-CTR pages to win more clicks.',
                    'Target position #1–3 for your best keywords — CTR climbs steeply in the top three results.',
                    'Since most traffic is mobile, prioritize mobile Core Web Vitals and layout.',
                    'Diversify away from a single source: build referral and social channels to reduce risk.',
                ]}
            />
        </div>
    );
};

const TrafficAnalysisPage = () => (
    <ReportGate>
        <TrafficBody />
    </ReportGate>
);

export default TrafficAnalysisPage;
