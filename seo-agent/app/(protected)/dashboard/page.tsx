'use client';
import React, { useCallback, useEffect, useState } from 'react';
import { Plus, Search, ChevronDown, Layers, Loader2, AlertCircle, RefreshCw } from 'lucide-react';
import ProjectCard from '../../components/dashboard/projectCard';
import PromptBox from '../../components/promptbox/page';
import {
  getProjects,
  updateProjectStatus,
  deleteProject,
  formatMetric,
  formatCtr,
  type Project,
  type ProjectStatus,
} from '@/src/lib/api';

const ProjectsDashboard = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [createProjectForm, setCreateProjectForm] = useState<'active' | 'inactive'>('inactive');

  const loadProjects = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getProjects();
      setProjects(data);
    } catch {
      setError('Failed to load projects. Check your connection and try again.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProjects();
  }, [loadProjects]);

  const handleProjectStatusChange = async (projectId: string, newStatus: ProjectStatus) => {
    const previous = projects;
    // Optimistic update, roll back if the request fails.
    setProjects((prev) =>
      prev.map((project) =>
        project._id === projectId ? { ...project, status: newStatus } : project
      )
    );
    try {
      await updateProjectStatus(projectId, newStatus);
    } catch {
      setProjects(previous);
      setError('Could not update project status. Please try again.');
    }
  };

  const handleProjectDelete = async (projectId: string) => {
    const previous = projects;
    setProjects((prev) => prev.filter((project) => project._id !== projectId));
    try {
      await deleteProject(projectId);
    } catch {
      setProjects(previous);
      setError('Could not delete project. Please try again.');
    }
  };

  const filteredProjects = projects.filter((project) => {
    const matchesStatus = statusFilter === 'all' || project.status === statusFilter;
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      project.name.toLowerCase().includes(query) ||
      project.liveUrl.toLowerCase().includes(query);
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="flex-1 h-full min-h-0 flex flex-col bg-[#05070C] text-slate-300 font-sans p-6 md:p-10 select-none overflow-hidden relative">

      {/* 1. Header Navigation Module */}
      <header className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-6 border-b border-slate-900 bg-[#05070C] shrink-0">
        <div>
          <h1 className="text-xl font-black tracking-tight text-white flex items-center gap-2">
            Your Projects <span>🚀</span>
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">Track rankings, traffic, and crawl health for every site you're optimizing.</p>
        </div>

        <div>
          <button
            onClick={() => setCreateProjectForm('active')}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-black bg-lime-400 hover:bg-lime-500 transition-all shadow-[0_0_20px_rgba(163,230,53,0.1)] active:scale-[0.98]"
          >
            <Plus size={14} strokeWidth={3} />
            <span>Create new project</span>
          </button>
        </div>
      </header>

      {/* 2. Operational Control Strip */}
      <div className="my-6 flex flex-col sm:flex-row gap-3 items-center justify-between shrink-0">
        <div className="relative w-full sm:w-72">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
          <input
            type="text"
            placeholder="Filter by context path..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-black/40 border border-slate-900 py-2 pl-9 pr-4 text-xs text-white placeholder-slate-600 transition-all outline-none focus:border-lime-400 focus:ring-1 focus:ring-lime-400/20"
          />
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <span className="text-[10px] font-black uppercase tracking-widest text-slate-600">Status Frame:</span>
          <div className="relative inline-block text-left">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as 'all' | 'active' | 'inactive')}
              className="bg-[#0B0F19] text-slate-300 font-semibold text-xs py-2 pl-3 pr-8 border border-slate-900 outline-none cursor-pointer hover:border-slate-800 transition-all appearance-none"
            >
              <option value="all">All Targets</option>
              <option value="active">Active Trackers</option>
              <option value="inactive">Inactive Hold</option>
            </select>
            <ChevronDown size={12} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Inline error banner */}
      {error && (
        <div className="mb-4 flex items-center justify-between gap-3 px-4 py-2.5 bg-rose-950/40 border border-rose-900/50 text-rose-300 text-xs shrink-0">
          <span className="flex items-center gap-2">
            <AlertCircle size={14} className="text-rose-400" />
            {error}
          </span>
          <button
            onClick={loadProjects}
            className="inline-flex items-center gap-1 font-semibold text-rose-200 hover:text-white transition-colors"
          >
            <RefreshCw size={12} /> Retry
          </button>
        </div>
      )}

      {/* 3. Core Operational Display Cards Grid */}
      {loading ? (
        <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center px-6">
          <Loader2 size={28} className="text-lime-400 animate-spin" />
          <p className="text-sm text-slate-500 mt-4">Loading your projects…</p>
        </div>
      ) : filteredProjects.length > 0 ? (
        <main className="flex-1 min-h-0 overflow-y-auto gap-3 grid grid-cols-[repeat(auto-fit,minmax(280px,1fr))] xl:grid-cols-4 pr-1 pb-6 animate-in fade-in duration-300 scrollbar-theme">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project._id}
              projectId={project._id}
              img={project.image || 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=500&auto=format&fit=crop&q=60'}
              projectName={project.name}
              liveUrl={project.liveUrl}
              projectStatus={project.status === 'active' ? 'active' : 'inactive'}
              rank={project.metrics?.liveRank ?? 0}
              searchImpression={formatMetric(project.metrics?.searchImpression)}
              ctr={formatCtr(project.metrics?.ctr)}
              traffic={formatMetric(project.metrics?.traffic)}
              onStatusChange={(newStatus) => handleProjectStatusChange(project._id, newStatus)}
              onDelete={() => handleProjectDelete(project._id)}
            />
          ))}
        </main>
      ) : (
        <div className="flex-1 min-h-0 flex flex-col items-center justify-center text-center px-6">
          <div className="w-16 h-16 bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-600 mb-5">
            {projects.length === 0 ? (
              <Layers size={26} />
            ) : (
              <Search size={26} />
            )}
          </div>

          {projects.length === 0 ? (
            <>
              <h3 className="text-base font-bold text-white">No projects yet</h3>
              <p className="text-sm text-slate-500 max-w-sm mt-1.5">
                Create your first project to start tracking search rankings, impressions, and crawl health.
              </p>
              <button
                onClick={() => setCreateProjectForm('active')}
                className="mt-5 inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-bold text-black bg-lime-400 hover:bg-lime-500 transition-all shadow-[0_0_20px_rgba(163,230,53,0.1)] active:scale-[0.98]"
              >
                <Plus size={15} strokeWidth={3} />
                <span>Create new project</span>
              </button>
            </>
          ) : (
            <>
              <h3 className="text-base font-bold text-white">No matches found</h3>
              <p className="text-sm text-slate-500 max-w-sm mt-1.5">
                Nothing matches{searchQuery ? <> &ldquo;<span className="text-slate-300 font-medium">{searchQuery}</span>&rdquo;</> : ' your current filters'}. Try a different search term or status filter.
              </p>
              <button
                onClick={() => { setSearchQuery(''); setStatusFilter('all'); }}
                className="mt-5 inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-slate-300 bg-zinc-900 border border-zinc-800 hover:border-zinc-700 hover:bg-zinc-800/80 transition-all active:scale-[0.98]"
              >
                Clear filters
              </button>
            </>
          )}
        </div>
      )}

      {/* OVERLAY MODAL FORM HOOK ENTRY POINT */}
      {createProjectForm === 'active' && (
        <PromptBox
          onClose={() => setCreateProjectForm('inactive')}
          onCreated={(project) => {
            setProjects((prev) => [project, ...prev]);
            setCreateProjectForm('inactive');
          }}
        />
      )}

    </div>
  );
};

export default ProjectsDashboard;
