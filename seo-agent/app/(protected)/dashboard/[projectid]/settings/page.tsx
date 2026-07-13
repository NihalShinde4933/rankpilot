'use client';
import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
    GitBranchIcon, Plus, Trash2, Save, Loader2, Copy, Check, KeyRound, Link2, ShieldCheck,
    AlertCircle, Search, ExternalLink, RefreshCw,
    TrendingUp,
} from 'lucide-react';
import { useProjectReport } from '@/src/context/ProjectReport.context';
import Panel from '../../../../components/charts/Panel';
import { getSettings, updateSettings, type PathMapping, type ProjectSettings } from '../_shared';
import { verifyGscAccess, getGscInfo, GitHubRepo } from '@/src/lib/seo';
import { getGithubRepos, selectGithubRepo, updateAllowAutoPR } from '@/src/lib/seo';
import api from '@/src/lib/api';

// const GSC_CONNECT_URL = (projectId: string) =>
//     `${process.env.NEXT_PUBLIC_API_URL_DEVELOPMENT}/gsc/connect?projectId=${projectId}`;

const SettingsPage = () => {
    const { projectId, project } = useProjectReport();
    const searchParams = useSearchParams();
    const [settings, setSettings] = useState<ProjectSettings | null>(null);
    const [repositoryUrl, setRepositoryUrl] = useState('');
    const [mappings, setMappings] = useState<PathMapping[]>([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [saved, setSaved] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);
    // const [gscBanner, setGscBanner] = useState<'connected' | 'failed' | null>(null);

    const [gscEmail, setGscEmail] = useState<string | null>(null);
    const [verifying, setVerifying] = useState(false);
    const [copiedEmail, setCopiedEmail] = useState(false);

    const [ga4PropertyId, setGa4PropertyId] = useState('');
    const [verifyingGa4, setVerifyingGa4] = useState(false);

    const handleSaveGa4Property = async () => {
        await api.post(`/projects/${projectId}/ga4/property`, { propertyId: ga4PropertyId });
    };

    const handleVerifyGa4 = async () => {
        setVerifyingGa4(true);
        try {
            const res = await api.post(`/projects/${projectId}/ga4/verify`);
            setSettings((s) => s ? { ...s, ga4Connected: res.data.connected } : s);
        } finally {
            setVerifyingGa4(false);
        }
    };

    useEffect(() => {
        getGscInfo().then((r) => setGscEmail(r.serviceAccountEmail)).catch(() => { });
    }, []);

    const handleVerify = async () => {
        setVerifying(true);
        try {
            const { connected } = await verifyGscAccess(projectId);
            setSettings((s) => s ? { ...s, gscConnected: connected } : s);
            // setGscBanner(connected ? 'connected' : 'failed');
        } catch {
            // setGscBanner('failed');
        } finally {
            setVerifying(false);
        }
    };

    const copyEmail = () => {
        if (!gscEmail) return;
        navigator.clipboard.writeText(gscEmail);
        setCopiedEmail(true);
        setTimeout(() => setCopiedEmail(false), 2000);
    };

    useEffect(() => {
        getSettings(projectId)
            .then((s) => { setSettings(s); setRepositoryUrl(s.repositoryUrl); setMappings(s.pathMappings.length ? s.pathMappings : []); })
            .catch(() => setError('Failed to load settings.'))
            .finally(() => setLoading(false));
    }, [projectId]);

    // Show a one-time banner after redirect back from Google's OAuth consent screen.
    // useEffect(() => {
    //     const gscParam = searchParams.get('gsc');
    //     if (gscParam === 'connected') {
    //         setGscBanner('connected');
    //         getSettings(projectId).then(setSettings).catch(() => { });
    //     } else if (gscParam === 'failed') {
    //         setGscBanner('failed');
    //     }
    // }, [searchParams, projectId]);

    const addRow = () => setMappings((m) => [...m, { repoPath: '', liveUrl: '' }]);
    const removeRow = (i: number) => setMappings((m) => m.filter((_, idx) => idx !== i));
    const updateRow = (i: number, field: keyof PathMapping, value: string) =>
        setMappings((m) => m.map((row, idx) => (idx === i ? { ...row, [field]: value } : row)));

    const handleSave = async () => {
        setSaving(true); setError(null); setSaved(false);
        try {
            const clean = mappings.filter((m) => m.repoPath.trim() && m.liveUrl.trim());
            const s = await updateSettings(projectId, { repositoryUrl: repositoryUrl.trim(), pathMappings: clean });
            setSettings(s); setMappings(s.pathMappings); setSaved(true);
            setTimeout(() => setSaved(false), 2500);
        } catch {
            setError('Failed to save settings.');
        } finally {
            setSaving(false);
        }
    };
    const [repos, setRepos] = useState<GitHubRepo[]>([]);
    const [loadingRepos, setLoadingRepos] = useState(false);
    const [selectedRepo, setSelectedRepo] = useState('');

    const loadRepos = async () => {
        setLoadingRepos(true);
        try {
            const r = await getGithubRepos(projectId);
            setRepos(r);
        } catch {
            // likely not connected yet — fine, button below handles that
        } finally {
            setLoadingRepos(false);
        }
    };

    const handleSelectRepo = async (fullName: string) => {
        const repo = repos.find((r) => r.fullName === fullName);
        if (!repo) return;
        setSelectedRepo(fullName);
        const s = await selectGithubRepo(projectId, repo.fullName, repo.defaultBranch);
        setSettings((prev) => prev ? { ...prev, githubRepoFullName: s.repoFullName } : prev);
    };

    const handleToggleAutoPR = async (checked: boolean) => {
        const s = await updateAllowAutoPR(projectId, checked);
        setSettings((prev) => prev ? { ...prev, allowAutoPR: s.allowAutoPR } : prev);
    };

    useEffect(() => {
        if (settings?.githubConnected) loadRepos();
    }, [settings?.githubConnected]);


    const verifyTag = settings?.verificationToken
        ? `<meta name="seopilot-verification" content="${settings.verificationToken}" />`
        : '';

    const copyTag = () => { navigator.clipboard.writeText(verifyTag); setCopied(true); setTimeout(() => setCopied(false), 2000); };

    const liveUrlHost = project?.liveUrl?.replace(/^https?:\/\//, '').replace(/\/$/, '') || '';

    if (loading) {
        return <div className="flex items-center justify-center py-24"><Loader2 size={26} className="text-lime-400 animate-spin" /></div>;
    }

    return (
        <div className="space-y-6 max-w-[1000px] mx-auto animate-in fade-in duration-300">
            {error && (
                <div className="flex items-center gap-2 px-4 py-2.5 bg-rose-950/40 border border-rose-900/50 text-rose-300 text-xs">
                    <AlertCircle size={14} /> {error}
                </div>
            )}

            {/* {gscBanner === 'connected' && (
                <div className="flex items-center gap-2 px-4 py-2.5 bg-emerald-950/40 border border-emerald-900/50 text-emerald-300 text-xs">
                    <ShieldCheck size={14} /> Search Console connected. If this site isn't verified in your Google account yet, complete verification below first — data won't appear until it is.
                </div>
            )} */}
            {/* {gscBanner === 'failed' && (
                <div className="flex items-center gap-2 px-4 py-2.5 bg-rose-950/40 border border-rose-900/50 text-rose-300 text-xs">
                    <AlertCircle size={14} /> Search Console connection failed or was cancelled. Try again below.
                </div>
            )} */}

            {/* Google Search Console connection */}
            <Panel title="Google Search Console" subtitle="Real traffic, impressions, clicks & position data" action={<Search size={16} className="text-slate-500" />}>
                <div className="flex items-center gap-2 text-xs mb-4">
                    {settings?.gscConnected
                        ? <span className="inline-flex items-center gap-1.5 text-emerald-400"><ShieldCheck size={13} /> Access granted</span>
                        : <span className="inline-flex items-center gap-1.5 text-slate-500"><AlertCircle size={13} /> Not connected</span>}
                </div>

                <div className="bg-black/30 border border-zinc-800 p-3.5 mb-4">
                    <p className="text-xs font-semibold text-slate-200 mb-1.5">Add our reader account to your Search Console property</p>
                    <ol className="text-[11px] text-slate-500 space-y-1.5 list-decimal list-inside mb-3">
                        <li>Open <a href="https://search.google.com/search-console" target="_blank" rel="noreferrer" className="text-lime-400 hover:underline inline-flex items-center gap-0.5">Search Console <ExternalLink size={9} /></a> and select this property (add it first if it isn't there yet, and verify ownership).</li>
                        <li>Go to <span className="text-slate-400">Settings → Users and permissions → Add user</span>.</li>
                        <li>Paste the email below, set permission to <span className="text-slate-400">Restricted</span> (read-only is enough), and save.</li>
                    </ol>

                    {gscEmail ? (
                        <div className="relative border border-zinc-800 bg-black/60 font-mono text-xs text-lime-400 p-3 pr-10">
                            {gscEmail}
                            <button onClick={copyEmail} className="absolute top-2 right-2 p-1 text-zinc-400 hover:text-white transition-colors">
                                {copiedEmail ? <Check size={13} className="text-lime-400" /> : <Copy size={13} />}
                            </button>
                        </div>
                    ) : (
                        <p className="text-[11px] text-slate-600">Service account not configured on the server yet.</p>
                    )}
                </div>

                <button
                    onClick={handleVerify}
                    disabled={verifying || !gscEmail}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-black bg-lime-400 hover:bg-lime-500 disabled:opacity-60 transition-colors"
                >
                    {verifying ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />}
                    {verifying ? 'Checking…' : 'Verify Access'}
                </button>
            </Panel>

            {/* Google Analytics 4 connection */}
            <Panel title="Google Analytics 4" subtitle="Real channel & device breakdown" action={<TrendingUp size={16} className="text-slate-500" />}>
                <p className="text-[11px] text-slate-500 mb-3">
                    Add our service account email (shown above in Search Console) as a <span className="text-slate-400">Viewer</span> under
                    GA4 Admin → Property Access Management, then enter your Property ID below.
                </p>
                <div className="flex gap-2 mb-3">
                    <input
                        value={ga4PropertyId}
                        onChange={(e) => setGa4PropertyId(e.target.value)}
                        placeholder="e.g. 123456789"
                        className="flex-1 bg-black/40 border border-zinc-800 px-3 py-2 text-xs text-zinc-100 placeholder-zinc-600 outline-none focus:border-lime-400"
                    />
                    <button onClick={handleSaveGa4Property} className="px-3 py-2 text-xs font-bold text-slate-300 bg-zinc-900 border border-zinc-800 hover:border-zinc-700">Save</button>
                </div>
                <button onClick={handleVerifyGa4} disabled={verifyingGa4} className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-black bg-lime-400 hover:bg-lime-500 disabled:opacity-60 transition-colors">
                    {verifyingGa4 ? <Loader2 size={13} className="animate-spin" /> : <RefreshCw size={13} />} Verify Access
                </button>
            </Panel>

            {/* GitHub connection */}
            <Panel title="GitHub Repository" subtitle="Connect a repo for code-level SEO fixes" action={<GitBranchIcon size={16} className="text-slate-500" />}>
                <div className="flex items-center gap-2 text-xs mb-4">
                    {settings?.githubConnected
                        ? <span className="inline-flex items-center gap-1.5 text-emerald-400"><ShieldCheck size={13} /> GitHub connected</span>
                        : <span className="inline-flex items-center gap-1.5 text-slate-500"><AlertCircle size={13} /> Not connected</span>}
                </div>

                {!settings?.githubConnected && (
                    <a
                        href={`${process.env.NEXT_PUBLIC_API_URL_DEVELOPMENT}/github-integration/connect?projectId=${projectId}`}
                        className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-black bg-lime-400 hover:bg-lime-500 transition-colors"
                    >
                        <GitBranchIcon size={13} /> Connect GitHub
                    </a>
                )}

                {settings?.githubConnected && (
                    <div className="space-y-4">
                        <div>
                            <label className="text-xs font-semibold text-slate-400 block mb-1.5">Repository</label>
                            {loadingRepos ? (
                                <p className="text-xs text-slate-600">Loading repos…</p>
                            ) : (
                                <select
                                    value={settings.githubRepoFullName || selectedRepo}
                                    onChange={(e) => handleSelectRepo(e.target.value)}
                                    className="w-full bg-black/40 border border-zinc-800 px-3 py-2 text-xs text-zinc-100 outline-none focus:border-lime-400"
                                >
                                    <option value="">Select a repository…</option>
                                    {repos.map((r) => (
                                        <option key={r.fullName} value={r.fullName}>{r.fullName}{r.private ? ' (private)' : ''}</option>
                                    ))}
                                </select>
                            )}
                        </div>

                        <label className="flex items-start gap-2.5 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={!!settings.allowAutoPR}
                                onChange={(e) => handleToggleAutoPR(e.target.checked)}
                                className="mt-0.5 accent-lime-400"
                            />
                            <div>
                                <p className="text-xs font-semibold text-slate-200">Allow automatic pull requests</p>
                                <p className="text-[11px] text-slate-500 mt-0.5">
                                    When off (default), approving a code fix only shows the suggested diff for you to review and apply manually.
                                    When on, approving opens a real PR against your repo automatically.
                                </p>
                            </div>
                        </label>
                    </div>
                )}
            </Panel>

            {/* Path sync table */}
            <Panel title="Path Sync Table" subtitle="Map repository files to their live production URLs" action={<Link2 size={16} className="text-slate-500" />}>
                <div className="space-y-2">
                    <div className="hidden sm:grid grid-cols-[1fr_1fr_auto] gap-2 text-[10px] font-bold uppercase tracking-wider text-slate-600 px-1">
                        <span>Repo Path</span><span>Live URL</span><span />
                    </div>
                    {mappings.length === 0 && (
                        <p className="text-xs text-slate-600 py-3 text-center">No mappings yet — add one to connect a component file to its live path.</p>
                    )}
                    {mappings.map((m, i) => (
                        <div key={i} className="grid grid-cols-1 sm:grid-cols-[1fr_1fr_auto] gap-2">
                            <input
                                value={m.repoPath}
                                onChange={(e) => updateRow(i, 'repoPath', e.target.value)}
                                placeholder="/src/app/layout.tsx"
                                className="bg-black/40 border border-zinc-800 px-3 py-2 text-xs font-mono text-zinc-100 placeholder-zinc-600 outline-none focus:border-lime-400 transition-colors"
                            />
                            <input
                                value={m.liveUrl}
                                onChange={(e) => updateRow(i, 'liveUrl', e.target.value)}
                                placeholder="https://site.com/"
                                className="bg-black/40 border border-zinc-800 px-3 py-2 text-xs font-mono text-zinc-100 placeholder-zinc-600 outline-none focus:border-lime-400 transition-colors"
                            />
                            <button onClick={() => removeRow(i)} className="p-2 text-slate-500 hover:text-rose-400 border border-zinc-800 hover:border-rose-900/50 transition-colors justify-self-start" title="Remove">
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))}
                    <button onClick={addRow} className="mt-1 inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-slate-300 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors">
                        <Plus size={13} /> Add mapping
                    </button>
                </div>
            </Panel>

            {/* Verification token */}
            {
                verifyTag && (
                    <Panel title="Search Engine Verification" subtitle="Inject this meta tag into your site's <head>" action={<KeyRound size={16} className="text-slate-500" />}>
                        <div className="relative border border-zinc-800 bg-black/60 font-mono text-xs text-zinc-300 p-4 pr-12 overflow-x-auto">
                            <pre className="whitespace-pre-wrap break-all">{verifyTag}</pre>
                            <button onClick={copyTag} className="absolute top-2.5 right-2.5 p-1.5 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors">
                                {copied ? <Check size={13} className="text-lime-400" /> : <Copy size={13} />}
                            </button>
                        </div>
                    </Panel>
                )
            }

            {/* Integrations (informational) */}
            <Panel title="Integrations & API Keys" subtitle="Provider keys are configured server-side via environment variables" action={<KeyRound size={16} className="text-slate-500" />}>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {[
                        { label: 'Google PageSpeed', env: 'PAGESPEED_API_KEY', note: 'Real Core Web Vitals' },
                        { label: 'Anthropic (Claude)', env: 'ANTHROPIC_API_KEY', note: 'Live AI-visibility + scripts' },
                        { label: 'DataForSEO (backlinks/rank)', env: 'DATAFORSEO_*', note: 'Configured — pending account verification' },
                        { label: 'Google Search Console', env: 'GOOGLE_CLIENT_*', note: settings?.gscConnected ? 'Connected' : 'Connect above' },
                    ].map((k) => (
                        <div key={k.env} className="p-3 bg-black/30 border border-zinc-800">
                            <p className="text-xs font-semibold text-slate-200">{k.label}</p>
                            <p className="text-[10px] text-slate-500 mt-0.5">Set <code className="text-lime-500/80">{k.env}</code> — {k.note}</p>
                        </div>
                    ))}
                </div>
            </Panel>

            {/* Save bar */}
            <div className="flex items-center justify-end gap-3 sticky bottom-0 py-3 bg-[#05070C]/80 backdrop-blur border-t border-zinc-900">
                {saved && <span className="text-xs text-emerald-400 inline-flex items-center gap-1"><Check size={13} /> Saved</span>}
                <button
                    onClick={handleSave}
                    disabled={saving}
                    className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-bold text-black bg-lime-400 hover:bg-lime-500 disabled:opacity-60 transition-all active:scale-[0.98]"
                >
                    {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />}
                    {saving ? 'Saving…' : 'Save Settings'}
                </button>
            </div>
        </div >
    );
};

export default SettingsPage;