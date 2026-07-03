'use client';
import React from 'react';
import SourceBadge from './SourceBadge';
import type { DataSource } from '@/src/lib/seo';

interface PanelProps {
    title?: string;
    subtitle?: string;
    source?: DataSource;
    action?: React.ReactNode;
    className?: string;
    children: React.ReactNode;
}

/** Consistent titled card container used across every report page. */
const Panel = ({ title, subtitle, source, action, className = '', children }: PanelProps) => (
    <section className={`bg-zinc-950 border border-zinc-800 p-5 ${className}`}>
        {(title || source || action) && (
            <header className="flex items-start justify-between gap-3 mb-4">
                <div>
                    {title && <h3 className="text-sm font-black text-white tracking-tight">{title}</h3>}
                    {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                    {source && <SourceBadge source={source} />}
                    {action}
                </div>
            </header>
        )}
        {children}
    </section>
);

export default Panel;
