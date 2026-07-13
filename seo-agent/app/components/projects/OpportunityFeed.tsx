'use client';
import React from 'react';
import { Bell } from 'lucide-react';
import Panel from '../charts/Panel';

interface OpportunityItem { id: string; type: string; summary: string; createdAt: string }

export const OpportunityFeed = ({ items }: { items: OpportunityItem[] }) => (
    <Panel title="Opportunity Feed" subtitle="Backlink losses, competitor moves, keyword drops" action={<Bell size={16} className="text-slate-500" />}>
        {items.length === 0 ? (
            <p className="text-xs text-slate-600 py-6 text-center">No alerts yet — check back after your next scheduled audit.</p>
        ) : (
            <div className="space-y-2 max-h-80 overflow-y-auto">
                {items.map((n) => (
                    <div key={n.id} className="p-2.5 bg-black/30 border border-zinc-900">
                        <p className="text-xs text-slate-300">{n.summary}</p>
                        <p className="text-[10px] text-slate-600 mt-0.5">{new Date(n.createdAt).toLocaleString()}</p>
                    </div>
                ))}
            </div>
        )}
    </Panel>
);