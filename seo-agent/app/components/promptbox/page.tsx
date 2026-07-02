'use client';
import React, { useRef, useState } from 'react';
import { Sparkles, X, Copy, Check, GitPullRequest, KeyRound, Image as ImageIcon, Loader2, AlertCircle } from 'lucide-react';
import { createProject, type Project } from '@/src/lib/api';

interface PromptBoxProps {
  onClose: () => void;
  onCreated?: (project: Project) => void;
}

const PromptBox = ({ onClose, onCreated }: PromptBoxProps) => {
  const [name, setName] = useState('');
  const [liveUrl, setLiveUrl] = useState('');
  const [repositoryUrl, setRepositoryUrl] = useState('');
  const [keywords, setKeywords] = useState<string[]>([]);
  const [currentKeyword, setCurrentKeyword] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const verificationCode = `\n<meta name="seopilot-verification" content="sp_auth_908123bc7890ef12" />`;

  const handleCopyCode = () => {
    navigator.clipboard.writeText(verificationCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleAddKeyword = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && currentKeyword.trim()) {
      e.preventDefault();
      if (keywords.length < 10 && !keywords.includes(currentKeyword.trim())) {
        setKeywords([...keywords, currentKeyword.trim()]);
        setCurrentKeyword('');
      }
    }
  };

  const handleRemoveKeyword = (indexToRemove: number) => {
    setKeywords(keywords.filter((_, index) => index !== indexToRemove));
  };

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleSubmit = async () => {
    if (submitting) return;
    setError(null);

    if (!name.trim() || !liveUrl.trim()) {
      setError('Project name and live target domain URL are required.');
      return;
    }

    setSubmitting(true);
    try {
      const project = await createProject({
        name: name.trim(),
        liveUrl: liveUrl.trim(),
        repositoryUrl: repositoryUrl.trim() || undefined,
        keywords,
        image: imageFile,
      });
      onCreated?.(project);
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to deploy project. Please try again.';
      setError(message);
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-md flex items-center justify-center p-4 md:p-10 animate-in fade-in duration-200">

      <div className="w-full max-w-5xl max-h-[90vh] bg-zinc-950 border border-zinc-900 flex flex-col overflow-hidden relative shadow-2xl shadow-black/80">

        {/* CLOSE BUTTON */}
        <button
          onClick={onClose}
          disabled={submitting}
          className="absolute top-5 right-5 z-20 p-2 bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700 hover:bg-zinc-800/80 active:scale-95 transition-all disabled:opacity-40"
        >
          <X size={18} strokeWidth={2.5} />
        </button>

        {/* HEADER */}
        <div className="p-6 md:p-7 border-b border-zinc-900 flex items-center gap-3.5 bg-zinc-950/80 backdrop-blur shrink-0 pr-16">
          <div className="w-11 h-11 bg-zinc-900 border border-zinc-800 flex items-center justify-center text-[#9acd32] shrink-0">
            <Sparkles size={20} />
          </div>
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white">Initialize Target Crawler</h2>
            <p className="text-sm text-zinc-500 mt-0.5">Configure parameters to deploy independent SEO micro-instances.</p>
          </div>
        </div>

        {/* WORKSPACE */}
        <div className="flex-1 flex flex-col md:flex-row overflow-hidden">

          {/* LEFT COLUMN */}
          <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-7 border-b md:border-b-0 md:border-r border-zinc-900 scrollbar-theme">

            {/* Repository Link */}
            <div className="flex flex-col gap-2">
              <label className="text-sm font-semibold text-zinc-300">
                Repository Source Vector
              </label>
              <input
                type="url"
                value={repositoryUrl}
                onChange={(e) => setRepositoryUrl(e.target.value)}
                placeholder="https://github.com/username/project-repo"
                className="w-full bg-zinc-900/40 border border-zinc-800 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-[#9acd32] transition-colors"
              />
              <div className="mt-1 flex gap-3 p-3.5 bg-blue-950/20 border border-blue-900/30 text-blue-300/90 text-sm leading-relaxed">
                <GitPullRequest size={16} className="shrink-0 mt-0.5 text-blue-400" />
                <p>
                  <span className="font-semibold text-blue-200">Access Node:</span> Submitting this profile allows{' '}
                  <span className="text-white font-mono font-semibold px-0.5">SEOPilot</span> to open hotfix optimization PRs directly in your repo.
                </p>
              </div>
            </div>

            {/* Verification Code Block */}
            <div className="flex flex-col gap-2.5">
              <label className="text-sm font-semibold text-zinc-300">
                Search Engine Verification Injection Token
              </label>
              <div className="relative border border-zinc-800 bg-black/60 overflow-hidden font-mono text-sm text-zinc-300 p-4 pr-14">
                <pre className="overflow-x-auto whitespace-pre-wrap">{verificationCode}</pre>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="absolute top-3 right-3 p-2 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
                >
                  {copied ? <Check size={14} className="text-[#9acd32]" /> : <Copy size={14} />}
                </button>
              </div>
            </div>

            {/* Keywords */}
            <div className="flex flex-col gap-2.5">
              <label className="text-sm font-semibold text-zinc-300 flex items-center justify-between">
                <span className="flex items-center gap-2"><KeyRound size={15} className="text-amber-500"/> Core Market Keywords Matrix</span>
                <span className={`text-sm font-semibold ${keywords.length === 10 ? "text-[#9acd32]" : "text-zinc-500"}`}>
                  {keywords.length} / 10
                </span>
              </label>
              <input
                type="text"
                value={currentKeyword}
                onChange={(e) => setCurrentKeyword(e.target.value)}
                onKeyDown={handleAddKeyword}
                disabled={keywords.length >= 10}
                placeholder={keywords.length >= 10 ? "Capacity maximum reached" : "Type a keyword or phrase and press Enter..."}
                className="w-full bg-zinc-900/40 border border-zinc-800 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-[#9acd32] transition-colors disabled:opacity-40"
              />
              {keywords.length > 0 && (
                <div className="flex flex-wrap gap-2 p-3 bg-zinc-900/20 border border-zinc-800 border-dashed">
                  {keywords.map((word, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1.5 bg-zinc-900 border border-zinc-800 text-zinc-200 px-2.5 py-1 text-sm font-medium">
                      {word}
                      <button type="button" onClick={() => handleRemoveKeyword(idx)} className="text-zinc-500 hover:text-rose-400 font-bold ml-1 text-base leading-none">×</button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT COLUMN */}
          <div className="w-full md:w-[380px] bg-zinc-950 p-6 md:p-8 flex flex-col justify-between shrink-0 space-y-6 overflow-y-auto scrollbar-theme">

            <div className="space-y-5">
              {/* Brand Asset */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-zinc-300">Project Brand Asset Cover</label>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageSelect}
                  className="hidden"
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full h-32 border border-dashed border-zinc-800 bg-zinc-900/20 hover:bg-zinc-900/40 flex flex-col items-center justify-center text-zinc-600 hover:text-zinc-400 cursor-pointer transition-all gap-1.5 group overflow-hidden relative"
                >
                  {imagePreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={imagePreview} alt="Brand asset preview" className="absolute inset-0 w-full h-full object-cover" />
                  ) : (
                    <>
                      <div className="p-2.5 bg-zinc-900 border border-zinc-800 group-hover:border-zinc-700 text-zinc-500 group-hover:text-[#9acd32] transition-colors">
                        <ImageIcon size={18} />
                      </div>
                      <span className="text-sm font-semibold mt-1">Upload Brand Mark / Image</span>
                      <span className="text-xs text-zinc-600">Drag asset, or click to browse</span>
                    </>
                  )}
                </div>
                {imageFile && (
                  <span className="text-xs text-zinc-500 truncate">Selected: {imageFile.name}</span>
                )}
              </div>

              {/* Identity */}
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-zinc-300">Project Identifier Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Vercel Analytics Portal"
                  className="w-full bg-zinc-900/40 border border-zinc-800 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-[#9acd32] transition-colors"
                />
              </div>

              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold text-zinc-300">Live Target Domain URL</label>
                <input
                  type="url"
                  value={liveUrl}
                  onChange={(e) => setLiveUrl(e.target.value)}
                  placeholder="https://domain.com"
                  className="w-full bg-zinc-900/40 border border-zinc-800 px-4 py-3 text-sm text-zinc-100 placeholder-zinc-600 outline-none focus:border-[#9acd32] transition-colors"
                />
              </div>
            </div>

            {/* Error + Submit */}
            <div className="pt-5 border-t border-zinc-900 space-y-3">
              {error && (
                <div className="flex items-start gap-2 px-3 py-2.5 bg-rose-950/40 border border-rose-900/50 text-rose-300 text-xs">
                  <AlertCircle size={14} className="text-rose-400 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
              <button
                type="button"
                onClick={handleSubmit}
                disabled={submitting}
                className="w-full py-3.5 bg-[#9acd32] hover:bg-[#a3db36] text-black font-bold text-sm tracking-wide uppercase transition-all duration-200 shadow-[0_0_15px_rgba(154,205,50,0.1)] hover:shadow-[0_0_20px_rgba(154,205,50,0.3)] disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {submitting ? (
                  <>
                    <Loader2 size={16} className="animate-spin" /> Deploying…
                  </>
                ) : (
                  'Deploy Engine Pipeline'
                )}
              </button>
            </div>

          </div>

        </div>
      </div>
    </div>
  );
};

export default PromptBox;
