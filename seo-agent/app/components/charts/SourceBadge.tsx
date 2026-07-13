'use client';
import React from 'react';
import { Zap, FlaskConical, Sparkles, Globe } from 'lucide-react';
import { SOURCE_LABEL, type DataSource } from '@/src/lib/seo';

/** Small badge marking whether a section's data is live or simulated. */
const SourceBadge = ({ source }: { source?: DataSource }) => {
    if (!source) return null;
    const isLive = source === 'pagespeed' || source === 'claude' || source === 'crawled';
    const Icon = source === 'claude' ? Sparkles : source === 'crawled' ? Globe : source === 'pagespeed' ? Zap : FlaskConical;
    return (
        <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider border ${
                isLive
                    ? 'bg-emerald-950/40 border-emerald-600/40 text-emerald-400'
                    : 'bg-amber-950/30 border-amber-700/40 text-amber-400'
            }`}
            title={isLive ? 'Live data from an external source' : 'Simulated data (connect a real provider via env keys)'}
        >
            <Icon size={10} />
            {SOURCE_LABEL[source]}
        </span>
    );
};

export default SourceBadge;
