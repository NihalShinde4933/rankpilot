'use client';
import React from 'react';
import { Award, Globe, TrendingUp, KeyRound, DollarSign } from 'lucide-react';
import MetricCard from '../charts/MetricCard';
import { formatMetric} from '@/src/lib/api';

interface Insights { authorityScore: number | null; referringDomains: number | null; organicTraffic: number | null; organicKeywords: number | null; paidKeywords: number | null }

const val = (v: number | null) => v == null ? '—' : formatMetric(v);

export const OverallInsightsGrid = ({ insights }: { insights: Insights }) => (
    <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <MetricCard label="Authority Score" value={val(insights.authorityScore)} icon={<Award size={15} />} accent="#a3e635" />
        <MetricCard label="Referring Domains" value={val(insights.referringDomains)} icon={<Globe size={15} />} accent="#38bdf8" />
        <MetricCard label="Organic Traffic" value={val(insights.organicTraffic)} icon={<TrendingUp size={15} />} accent="#22c55e" />
        <MetricCard label="Organic Keywords" value={val(insights.organicKeywords)} icon={<KeyRound size={15} />} accent="#a78bfa" />
        <MetricCard label="Paid Keywords" value={val(insights.paidKeywords)} icon={<DollarSign size={15} />} accent="#f59e0b" />
    </div>
);