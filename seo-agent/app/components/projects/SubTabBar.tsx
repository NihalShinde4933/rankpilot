// components/dashboard/SubTabBar.tsx
'use client';
import React from 'react';

export interface SubTabItem<T extends string> {
    key: T;
    label: string;
    icon: React.ElementType;
}

interface SubTabBarProps<T extends string> {
    tabs: SubTabItem<T>[];
    active: T;
    onChange: (key: T) => void;
}

export function SubTabBar<T extends string>({ tabs, active, onChange }: SubTabBarProps<T>) {
    return (
        <div className="flex items-center gap-2 mb-6 border-b border-zinc-900 overflow-x-auto">
            {tabs.map((t) => {
                const Icon = t.icon;
                const isActive = active === t.key;
                return (
                    <button
                        key={t.key}
                        onClick={() => onChange(t.key)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-xs font-semibold border-b-2 whitespace-nowrap transition-colors ${
                            isActive ? 'border-lime-400 text-white' : 'border-transparent text-slate-500 hover:text-slate-300'
                        }`}
                    >
                        <Icon size={14} /> {t.label}
                    </button>
                );
            })}
        </div>
    );
}
// USAGE EXAMPLE:

// const KEYWORD_SUBTABS: SubTabItem<'rankings' | 'opportunities' | 'cannibalization' | 'contentGap' | 'research'>[] = [
//     { key: 'rankings', label: 'Rankings', icon: TrendingUp },
//     { key: 'opportunities', label: 'Opportunities', icon: Target },
//     { key: 'cannibalization', label: 'Cannibalization', icon: AlertTriangle },
//     { key: 'contentGap', label: 'Content Gap', icon: Layers },
//     { key: 'research', label: 'Research', icon: Search },
// ];

// const [tab, setTab] = useState<'rankings' | 'opportunities' | 'cannibalization' | 'contentGap' | 'research'>('rankings');
// // ...
// <SubTabBar tabs={KEYWORD_SUBTABS} active={tab} onChange={setTab} />
// {tab === 'rankings' && <RankingsTab />}
// {tab === 'opportunities' && <OpportunitiesTab />}


// PageSubtabs needed
// Control Hub No — single screen by design
// Audit - Already has them (On-Page, Performance, Usability) — keep as-is
// Keywords - Yes — Rankings, Opportunities, Cannibalization, Content Gap, Keyword Research
// Competitor Analysis - Yes — Overview, Head-to-Head, Content They Publish, 
// Backlink Comparison Backlinks - Yes — Overview, Link Profile, New/Lost, Competitor Gap, Toxicity
// AI Visibility - Yes — Overview, Engine Breakdown, Mention Tracker, Prompt Library, Recommendations
// Traffic Analysis - Optional/light — Overview, Channels, Devices — can start as one page, split later if it gets dense
// Content Optimization - Yes — see below, this absorbs your "Content Suggestion" stub
// Local & Social - No — current single-page layout already covers GBP/Reviews/Social fine
// Settings - No — sections, not tabs