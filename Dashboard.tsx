'use client';

import { useEffect, useState, useCallback } from 'react';
import {
  RefreshCw,
  Lock,
  Trash2,
  Github,
  Triangle,
  AlertCircle,
  Archive,
  Box,
  Layers,
  XCircle,
  CheckSquare,
  Square,
  Settings,
  Eye,
  EyeOff,
  Download,
  KeyRound,
  ChevronDown,
  ChevronUp,
  Search,
  Filter,
  Zap,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore } from '@/lib/store';
import { fetchAllRepos, archiveRepo, deleteRepo, isInactive, isEmpty } from '@/lib/github';
import {
  fetchAllProjects,
  fetchAllDeployments,
  deleteDeployment,
  deleteProject,
  isFailedDeployment,
  isPreviewDeployment,
} from '@/lib/vercel';
import { clearVault, exportEncryptedBackup, changeVaultPassword } from '@/lib/vault';
import { downloadFile } from '@/lib/helpers';
import StatsCard from './StatsCard';
import RepoCard from './RepoCard';
import ProjectCard from './ProjectCard';
import DeploymentCard from './DeploymentCard';
import DangerModal from './DangerModal';

type DangerAction =
  | 'delete-inactive'
  | 'delete-failed'
  | 'remove-preview'
  | 'delete-empty'
  | 'clear-vault'
  | 'reset-app'
  | 'bulk-delete-repos'
  | 'bulk-delete-deployments'
  | 'archive-inactive'
  | null;

export default function Dashboard() {
  const {
    lock,
    githubToken,
    vercelToken,
    repos,
    projects,
    deployments,
    setRepos,
    setProjects,
    setDeployments,
    loadingRepos,
    loadingProjects,
    loadingDeployments,
    setLoadingRepos,
    setLoadingProjects,
    setLoadingDeployments,
    selectedRepos,
    selectedDeployments,
    selectAllRepos,
    clearRepoSelection,
    selectAllDeployments,
    clearDeploymentSelection,
    removeRepo,
    removeDeployment,
    removeProject,
    updateRepo,
  } = useStore();

  const [repoSearch, setRepoSearch] = useState('');
  const [repoFilter, setRepoFilter] = useState<'all' | 'inactive' | 'archived' | 'empty'>('all');
  const [deployFilter, setDeployFilter] = useState<'all' | 'failed' | 'preview' | 'ready'>('all');
  const [dangerAction, setDangerAction] = useState<DangerAction>(null);
  const [expandedSections, setExpandedSections] = useState({
    repos: true,
    projects: true,
    deployments: true,
    danger: false,
    vault: false,
  });
  const [showVaultSettings, setShowVaultSettings] = useState(false);
  const [changePwForm, setChangePwForm] = useState({
    current: '',
    next: '',
    confirm: '',
    show: false,
  });
  const [pwChanging, setPwChanging] = useState(false);

  const toggleSection = (key: keyof typeof expandedSections) =>
    setExpandedSections((prev) => ({ ...prev, [key]: !prev[key] }));

  const loadData = useCallback(async () => {
    if (!githubToken || !vercelToken) return;
    await Promise.all([loadRepos(), loadProjects(), loadDeployments()]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [githubToken, vercelToken]);

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function loadRepos() {
    if (!githubToken) return;
    setLoadingRepos(true);
    try {
      const data = await fetchAllRepos(githubToken);
      setRepos(data);
    } catch {
      toast.error('Failed to load GitHub repos');
    } finally {
      setLoadingRepos(false);
    }
  }

  async function loadProjects() {
    if (!vercelToken) return;
    setLoadingProjects(true);
    try {
      const data = await fetchAllProjects(vercelToken);
      setProjects(data);
    } catch {
      toast.error('Failed to load Vercel projects');
    } finally {
      setLoadingProjects(false);
    }
  }

  async function loadDeployments() {
    if (!vercelToken) return;
    setLoadingDeployments(true);
    try {
      const data = await fetchAllDeployments(vercelToken);
      setDeployments(data);
    } catch {
      toast.error('Failed to load Vercel deployments');
    } finally {
      setLoadingDeployments(false);
    }
  }

  // Computed stats
  const inactiveRepos = repos.filter((r) => isInactive(r) && !r.archived);
  const archivedRepos = repos.filter((r) => r.archived);
  const emptyRepos = repos.filter((r) => isEmpty(r));
  const failedDeployments = deployments.filter(isFailedDeployment);
  const previewDeployments = deployments.filter(isPreviewDeployment);

  // Filtered repos
  const filteredRepos = repos
    .filter((r) => {
      const matchesSearch =
        !repoSearch ||
        r.name.toLowerCase().includes(repoSearch.toLowerCase()) ||
        (r.description ?? '').toLowerCase().includes(repoSearch.toLowerCase());
      const matchesFilter =
        repoFilter === 'all'
          ? true
          : repoFilter === 'inactive'
          ? isInactive(r) && !r.archived
          : repoFilter === 'archived'
          ? r.archived
          : isEmpty(r);
      return matchesSearch && matchesFilter;
    })
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime());

  // Filtered deployments
  const filteredDeployments = deployments.filter((d) => {
    if (deployFilter === 'all') return true;
    if (deployFilter === 'failed') return isFailedDeployment(d);
    if (deployFilter === 'preview') return isPreviewDeployment(d);
    if (deployFilter === 'ready') return d.state === 'READY';
    return true;
  });

  // Bulk actions
  async function handleBulkArchiveInactive() {
    if (!githubToken) return;
    const targets = inactiveRepos;
    let count = 0;
    for (const repo of targets) {
      try {
        await archiveRepo(githubToken, repo.owner.login, repo.name);
        updateRepo(repo.id, { archived: true });
        count++;
      } catch {
        toast.error(`Failed to archive ${repo.name}`);
      }
    }
    toast.success(`Archived ${count} inactive repos`);
  }

  async function handleDeleteInactiveRepos() {
    if (!githubToken) return;
    const targets = inactiveRepos;
    let count = 0;
    for (const repo of targets) {
      try {
        await deleteRepo(githubToken, repo.owner.login, repo.name);
        removeRepo(repo.id);
        count++;
      } catch {
        toast.error(`Failed to delete ${repo.name}`);
      }
    }
    toast.success(`Deleted ${count} inactive repos`);
  }

  async function handleDeleteFailedDeployments() {
    if (!vercelToken) return;
    let count = 0;
    for (const d of failedDeployments) {
      try {
        await deleteDeployment(vercelToken, d.uid);
        removeDeployment(d.uid);
        count++;
      } catch {
        toast.error(`Failed to remove deployment`);
      }
    }
    toast.success(`Removed ${count} failed deployments`);
  }

  async function handleRemovePreviewDeployments() {
    if (!vercelToken) return;
    let count = 0;
    for (const d of previewDeployments) {
      try {
        await deleteDeployment(vercelToken, d.uid);
        removeDeployment(d.uid);
        count++;
      } catch {
        toast.error(`Failed to remove preview deployment`);
      }
    }
    toast.success(`Removed ${count} preview deployments`);
  }

  async function handleDeleteEmptyRepos() {
    if (!githubToken) return;
    let count = 0;
    for (const repo of emptyRepos) {
      try {
        await deleteRepo(githubToken, repo.owner.login, repo.name);
        removeRepo(repo.id);
        count++;
      } catch {
        toast.error(`Failed to delete ${repo.name}`);
      }
    }
    toast.success(`Deleted ${count} empty repos`);
  }

  async function handleBulkDeleteRepos() {
    if (!githubToken) return;
    const ids = Array.from(selectedRepos);
    let count = 0;
    for (const id of ids) {
      const repo = repos.find((r) => r.id === id);
      if (!repo) continue;
      try {
        await deleteRepo(githubToken, repo.owner.login, repo.name);
        removeRepo(id);
        count++;
      } catch {
        toast.error(`Failed to delete ${repo.name}`);
      }
    }
    clearRepoSelection();
    toast.success(`Deleted ${count} repos`);
  }

  async function handleBulkDeleteDeployments() {
    if (!vercelToken) return;
    const ids = Array.from(selectedDeployments);
    let count = 0;
    for (const id of ids) {
      try {
        await deleteDeployment(vercelToken, id);
        removeDeployment(id);
        count++;
      } catch {
        toast.error(`Failed to remove deployment`);
      }
    }
    clearDeploymentSelection();
    toast.success(`Removed ${count} deployments`);
  }

  function handleClearVault() {
    clearVault();
    lock();
    toast.success('Vault cleared');
    window.location.reload();
  }

  function handleExportBackup() {
    const backup = exportEncryptedBackup();
    downloadFile(
      backup,
      `repo-cleaner-backup-${new Date().toISOString().split('T')[0]}.json`
    );
    toast.success('Encrypted backup downloaded');
  }

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault();
    if (changePwForm.next !== changePwForm.confirm) {
      toast.error('New passwords do not match');
      return;
    }
    if (changePwForm.next.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    setPwChanging(true);
    try {
      const ok = changeVaultPassword(changePwForm.current, changePwForm.next);
      if (!ok) {
        toast.error('Current password is incorrect');
        return;
      }
      toast.success('Password changed successfully');
      setChangePwForm({ current: '', next: '', confirm: '', show: false });
    } finally {
      setPwChanging(false);
    }
  }

  function triggerDanger(action: DangerAction) {
    setDangerAction(action);
  }

  function executeDanger() {
    if (!dangerAction) return;
    switch (dangerAction) {
      case 'archive-inactive': handleBulkArchiveInactive(); break;
      case 'delete-inactive': handleDeleteInactiveRepos(); break;
      case 'delete-failed': handleDeleteFailedDeployments(); break;
      case 'remove-preview': handleRemovePreviewDeployments(); break;
      case 'delete-empty': handleDeleteEmptyRepos(); break;
      case 'bulk-delete-repos': handleBulkDeleteRepos(); break;
      case 'bulk-delete-deployments': handleBulkDeleteDeployments(); break;
      case 'clear-vault': handleClearVault(); break;
      case 'reset-app': handleClearVault(); break;
    }
  }

  const dangerModalContent: Record<
    NonNullable<DangerAction>,
    { title: string; description: string; label: string }
  > = {
    'archive-inactive': {
      title: `Archive ${inactiveRepos.length} inactive repos`,
      description: 'Archive all repositories that have not been updated in 90+ days.',
      label: 'Archive All',
    },
    'delete-inactive': {
      title: `Delete ${inactiveRepos.length} inactive repos`,
      description: 'Permanently delete all repositories that have not been updated in 90+ days.',
      label: 'Delete All',
    },
    'delete-failed': {
      title: `Remove ${failedDeployments.length} failed deployments`,
      description: 'Remove all deployments with ERROR or CANCELED state.',
      label: 'Remove All',
    },
    'remove-preview': {
      title: `Remove ${previewDeployments.length} preview deployments`,
      description: 'Remove all non-production Vercel deployments.',
      label: 'Remove All',
    },
    'delete-empty': {
      title: `Delete ${emptyRepos.length} empty repos`,
      description: 'Permanently delete all repositories with 0 files.',
      label: 'Delete All',
    },
    'bulk-delete-repos': {
      title: `Delete ${selectedRepos.size} selected repos`,
      description: 'Permanently delete all selected repositories from GitHub.',
      label: 'Delete Selected',
    },
    'bulk-delete-deployments': {
      title: `Remove ${selectedDeployments.size} selected deployments`,
      description: 'Remove all selected Vercel deployments.',
      label: 'Remove Selected',
    },
    'clear-vault': {
      title: 'Clear Vault',
      description: 'Delete all encrypted tokens and master hash from your device.',
      label: 'Clear Vault',
    },
    'reset-app': {
      title: 'Reset Application',
      description: 'Delete all app data and return to setup screen.',
      label: 'Reset App',
    },
  };

  const isLoading = loadingRepos || loadingProjects || loadingDeployments;

  return (
    <div className="min-h-screen bg-black">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-black/80 backdrop-blur-xl border-b border-zinc-900">
        <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          <div>
            <h1 className="text-white font-bold text-lg leading-tight">Repo Cleaner</h1>
            <p className="text-zinc-600 text-xs hidden sm:block">
              Private GitHub + Vercel cleanup console
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={loadData}
              disabled={isLoading}
              className="flex items-center gap-1.5 text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-2 rounded-xl transition disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Refresh</span>
            </button>
            <button
              onClick={() => toggleSection('vault')}
              className="flex items-center gap-1.5 text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-2 rounded-xl transition"
            >
              <Settings className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Vault</span>
            </button>
            <button
              onClick={lock}
              className="flex items-center gap-1.5 text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-2 rounded-xl transition"
            >
              <Lock className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Lock</span>
            </button>
            <button
              onClick={() => triggerDanger('clear-vault')}
              className="flex items-center gap-1.5 text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-3 py-2 rounded-xl transition"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Clear</span>
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        {/* Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
          <StatsCard
            label="Total Repos"
            value={repos.length}
            icon={Github}
            color="text-white"
          />
          <StatsCard
            label="Inactive Repos"
            value={inactiveRepos.length}
            icon={AlertCircle}
            color="text-red-400"
          />
          <StatsCard
            label="Archived"
            value={archivedRepos.length}
            icon={Archive}
            color="text-amber-400"
          />
          <StatsCard
            label="Vercel Projects"
            value={projects.length}
            icon={Triangle}
            color="text-blue-400"
          />
          <StatsCard
            label="Failed Deploys"
            value={failedDeployments.length}
            icon={XCircle}
            color="text-red-400"
          />
        </div>

        {/* GitHub Repositories Section */}
        <Section
          title="GitHub Repositories"
          icon={<Github className="w-4 h-4" />}
          count={filteredRepos.length}
          loading={loadingRepos}
          expanded={expandedSections.repos}
          onToggle={() => toggleSection('repos')}
        >
          {/* Toolbar */}
          <div className="flex flex-col sm:flex-row gap-3 mb-4">
            <div className="relative flex-1">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-600" />
              <input
                type="text"
                value={repoSearch}
                onChange={(e) => setRepoSearch(e.target.value)}
                placeholder="Search repos…"
                className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-8 pr-4 py-2 text-sm text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-700 transition"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {(['all', 'inactive', 'archived', 'empty'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setRepoFilter(f)}
                  className={`text-xs px-3 py-1.5 rounded-lg transition capitalize ${
                    repoFilter === f
                      ? 'bg-white text-black font-semibold'
                      : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                  }`}
                >
                  {f}
                  {f === 'inactive' && inactiveRepos.length > 0 && (
                    <span className="ml-1 text-red-400">({inactiveRepos.length})</span>
                  )}
                  {f === 'empty' && emptyRepos.length > 0 && (
                    <span className="ml-1 text-zinc-500">({emptyRepos.length})</span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Bulk actions */}
          {repos.length > 0 && (
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <button
                onClick={() =>
                  selectedRepos.size === repos.length ? clearRepoSelection() : selectAllRepos()
                }
                className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition"
              >
                {selectedRepos.size === repos.length ? (
                  <CheckSquare className="w-4 h-4" />
                ) : (
                  <Square className="w-4 h-4" />
                )}
                {selectedRepos.size > 0
                  ? `${selectedRepos.size} selected`
                  : 'Select all'}
              </button>
              {selectedRepos.size > 0 && (
                <button
                  onClick={() => triggerDanger('bulk-delete-repos')}
                  className="flex items-center gap-1.5 text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg transition"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Delete selected ({selectedRepos.size})
                </button>
              )}
              {inactiveRepos.length > 0 && (
                <button
                  onClick={() => triggerDanger('archive-inactive')}
                  className="flex items-center gap-1.5 text-xs bg-amber-400/10 hover:bg-amber-400/20 text-amber-400 border border-amber-400/20 px-3 py-1.5 rounded-lg transition"
                >
                  <Archive className="w-3.5 h-3.5" /> Archive inactive ({inactiveRepos.length})
                </button>
              )}
            </div>
          )}

          {loadingRepos ? (
            <LoadingGrid />
          ) : filteredRepos.length === 0 ? (
            <EmptyState message="No repos found" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredRepos.map((repo) => (
                <RepoCard key={repo.id} repo={repo} />
              ))}
            </div>
          )}
        </Section>

        {/* Vercel Projects Section */}
        <Section
          title="Vercel Projects"
          icon={<Triangle className="w-4 h-4" />}
          count={projects.length}
          loading={loadingProjects}
          expanded={expandedSections.projects}
          onToggle={() => toggleSection('projects')}
        >
          {loadingProjects ? (
            <LoadingGrid />
          ) : projects.length === 0 ? (
            <EmptyState message="No Vercel projects found" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {projects.map((project) => (
                <ProjectCard key={project.id} project={project} />
              ))}
            </div>
          )}
        </Section>

        {/* Vercel Deployments Section */}
        <Section
          title="Vercel Deployments"
          icon={<Layers className="w-4 h-4" />}
          count={filteredDeployments.length}
          loading={loadingDeployments}
          expanded={expandedSections.deployments}
          onToggle={() => toggleSection('deployments')}
        >
          {/* Filter row */}
          <div className="flex gap-2 flex-wrap mb-4">
            {(['all', 'failed', 'preview', 'ready'] as const).map((f) => (
              <button
                key={f}
                onClick={() => setDeployFilter(f)}
                className={`text-xs px-3 py-1.5 rounded-lg transition capitalize ${
                  deployFilter === f
                    ? 'bg-white text-black font-semibold'
                    : 'bg-zinc-800 text-zinc-400 hover:bg-zinc-700'
                }`}
              >
                {f}
                {f === 'failed' && failedDeployments.length > 0 && (
                  <span className="ml-1 text-red-400">({failedDeployments.length})</span>
                )}
                {f === 'preview' && (
                  <span className="ml-1 text-zinc-500">({previewDeployments.length})</span>
                )}
              </button>
            ))}
          </div>

          {/* Bulk deployment actions */}
          {deployments.length > 0 && (
            <div className="flex items-center gap-3 mb-4 flex-wrap">
              <button
                onClick={() =>
                  selectedDeployments.size === deployments.length
                    ? clearDeploymentSelection()
                    : selectAllDeployments()
                }
                className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition"
              >
                {selectedDeployments.size === deployments.length ? (
                  <CheckSquare className="w-4 h-4" />
                ) : (
                  <Square className="w-4 h-4" />
                )}
                {selectedDeployments.size > 0
                  ? `${selectedDeployments.size} selected`
                  : 'Select all'}
              </button>
              {selectedDeployments.size > 0 && (
                <button
                  onClick={() => triggerDanger('bulk-delete-deployments')}
                  className="flex items-center gap-1.5 text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg transition"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Remove selected ({selectedDeployments.size})
                </button>
              )}
            </div>
          )}

          {loadingDeployments ? (
            <LoadingGrid />
          ) : filteredDeployments.length === 0 ? (
            <EmptyState message="No deployments found" />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {filteredDeployments.map((d) => (
                <DeploymentCard key={d.uid} deployment={d} />
              ))}
            </div>
          )}
        </Section>

        {/* Danger Zone */}
        <Section
          title="Danger Zone"
          icon={<AlertCircle className="w-4 h-4 text-red-400" />}
          count={null}
          loading={false}
          expanded={expandedSections.danger}
          onToggle={() => toggleSection('danger')}
          danger
        >
          <p className="text-zinc-500 text-sm mb-4">
            All actions below are irreversible. Type DELETE to confirm each action.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <DangerButton
              label="Delete all inactive repos"
              sublabel={`${inactiveRepos.length} repos not updated in 90+ days`}
              disabled={inactiveRepos.length === 0}
              onClick={() => triggerDanger('delete-inactive')}
            />
            <DangerButton
              label="Archive inactive repos"
              sublabel={`${inactiveRepos.length} repos → archived`}
              disabled={inactiveRepos.length === 0}
              onClick={() => triggerDanger('archive-inactive')}
              soft
            />
            <DangerButton
              label="Delete failed deployments"
              sublabel={`${failedDeployments.length} ERROR/CANCELED deployments`}
              disabled={failedDeployments.length === 0}
              onClick={() => triggerDanger('delete-failed')}
            />
            <DangerButton
              label="Remove preview deployments"
              sublabel={`${previewDeployments.length} non-production deployments`}
              disabled={previewDeployments.length === 0}
              onClick={() => triggerDanger('remove-preview')}
            />
            <DangerButton
              label="Delete empty repos"
              sublabel={`${emptyRepos.length} repos with no files`}
              disabled={emptyRepos.length === 0}
              onClick={() => triggerDanger('delete-empty')}
            />
            <DangerButton
              label="Clear local vault"
              sublabel="Delete all encrypted tokens + master hash"
              onClick={() => triggerDanger('clear-vault')}
            />
          </div>
        </Section>

        {/* Vault Settings */}
        <Section
          title="Vault Settings"
          icon={<Settings className="w-4 h-4" />}
          count={null}
          loading={false}
          expanded={expandedSections.vault}
          onToggle={() => toggleSection('vault')}
        >
          <div className="space-y-4">
            {/* Change password */}
            <div className="glass rounded-xl p-4">
              <button
                onClick={() =>
                  setChangePwForm((prev) => ({ ...prev, show: !prev.show }))
                }
                className="flex items-center gap-2 text-white font-medium text-sm w-full"
              >
                <KeyRound className="w-4 h-4 text-zinc-400" />
                Change Master Password
                {changePwForm.show ? (
                  <ChevronUp className="w-4 h-4 ml-auto text-zinc-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 ml-auto text-zinc-500" />
                )}
              </button>

              {changePwForm.show && (
                <form onSubmit={handleChangePassword} className="mt-4 space-y-3">
                  <div>
                    <label className="text-xs text-zinc-500 mb-1 block">Current Password</label>
                    <input
                      type="password"
                      value={changePwForm.current}
                      onChange={(e) =>
                        setChangePwForm((p) => ({ ...p, current: e.target.value }))
                      }
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-zinc-700 transition"
                      placeholder="Current password"
                      required
                    />
                  </div>
                  <div>
                    <label className="text-xs text-zinc-500 mb-1 block">New Password</label>
                    <input
                      type="password"
                      value={changePwForm.next}
                      onChange={(e) =>
                        setChangePwForm((p) => ({ ...p, next: e.target.value }))
                      }
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-zinc-700 transition"
                      placeholder="New password (min 8 chars)"
                      required
                      minLength={8}
                    />
                  </div>
                  <div>
                    <label className="text-xs text-zinc-500 mb-1 block">Confirm New Password</label>
                    <input
                      type="password"
                      value={changePwForm.confirm}
                      onChange={(e) =>
                        setChangePwForm((p) => ({ ...p, confirm: e.target.value }))
                      }
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:border-zinc-700 transition"
                      placeholder="Confirm new password"
                      required
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={pwChanging}
                    className="w-full bg-white text-black rounded-xl py-2.5 text-sm font-semibold hover:bg-zinc-200 transition disabled:opacity-50"
                  >
                    {pwChanging ? 'Changing…' : 'Change Password'}
                  </button>
                </form>
              )}
            </div>

            {/* Other vault actions */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                onClick={handleExportBackup}
                className="flex items-center gap-2 glass rounded-xl p-4 text-left hover:bg-zinc-800/60 transition"
              >
                <Download className="w-4 h-4 text-zinc-400" />
                <div>
                  <div className="text-white text-sm font-medium">Export Backup</div>
                  <div className="text-zinc-500 text-xs">Download encrypted JSON backup</div>
                </div>
              </button>

              <button
                onClick={lock}
                className="flex items-center gap-2 glass rounded-xl p-4 text-left hover:bg-zinc-800/60 transition"
              >
                <Lock className="w-4 h-4 text-zinc-400" />
                <div>
                  <div className="text-white text-sm font-medium">Lock App</div>
                  <div className="text-zinc-500 text-xs">Return to lock screen</div>
                </div>
              </button>

              <button
                onClick={() => triggerDanger('clear-vault')}
                className="flex items-center gap-2 bg-red-500/5 border border-red-500/20 rounded-xl p-4 text-left hover:bg-red-500/10 transition"
              >
                <Trash2 className="w-4 h-4 text-red-400" />
                <div>
                  <div className="text-red-400 text-sm font-medium">Clear Vault</div>
                  <div className="text-zinc-600 text-xs">Delete all stored tokens & hash</div>
                </div>
              </button>

              <button
                onClick={() => triggerDanger('reset-app')}
                className="flex items-center gap-2 bg-red-500/5 border border-red-500/20 rounded-xl p-4 text-left hover:bg-red-500/10 transition"
              >
                <Zap className="w-4 h-4 text-red-400" />
                <div>
                  <div className="text-red-400 text-sm font-medium">Reset App</div>
                  <div className="text-zinc-600 text-xs">Wipe all data, return to setup</div>
                </div>
              </button>
            </div>
          </div>
        </Section>
      </main>

      {/* Danger Modal */}
      {dangerAction && (
        <DangerModal
          isOpen={!!dangerAction}
          title={dangerModalContent[dangerAction].title}
          description={dangerModalContent[dangerAction].description}
          onConfirm={executeDanger}
          onClose={() => setDangerAction(null)}
          confirmLabel={dangerModalContent[dangerAction].label}
        />
      )}
    </div>
  );
}

// ── Sub-components ─────────────────────────────────────

function Section({
  title,
  icon,
  count,
  loading,
  expanded,
  onToggle,
  children,
  danger,
}: {
  title: string;
  icon: React.ReactNode;
  count: number | null;
  loading: boolean;
  expanded: boolean;
  onToggle: () => void;
  children: React.ReactNode;
  danger?: boolean;
}) {
  return (
    <div
      className={`glass rounded-2xl overflow-hidden ${
        danger ? 'border border-red-500/10' : ''
      }`}
    >
      <button
        onClick={onToggle}
        className="w-full flex items-center gap-3 p-5 text-left hover:bg-zinc-800/30 transition"
      >
        <span className={danger ? 'text-red-400' : 'text-zinc-400'}>{icon}</span>
        <span className="font-semibold text-white flex-1">{title}</span>
        {count !== null && (
          <span className="text-xs text-zinc-500 bg-zinc-800 px-2 py-0.5 rounded-full">
            {loading ? '…' : count}
          </span>
        )}
        {expanded ? (
          <ChevronUp className="w-4 h-4 text-zinc-600" />
        ) : (
          <ChevronDown className="w-4 h-4 text-zinc-600" />
        )}
      </button>
      {expanded && <div className="px-5 pb-5">{children}</div>}
    </div>
  );
}

function LoadingGrid() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {[...Array(6)].map((_, i) => (
        <div
          key={i}
          className="bg-zinc-900 rounded-2xl h-32 animate-pulse"
        />
      ))}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="flex items-center justify-center py-12 text-zinc-600 text-sm">
      {message}
    </div>
  );
}

function DangerButton({
  label,
  sublabel,
  disabled,
  onClick,
  soft,
}: {
  label: string;
  sublabel: string;
  disabled?: boolean;
  onClick: () => void;
  soft?: boolean;
}) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`flex flex-col gap-1 rounded-xl p-4 text-left transition disabled:opacity-30 disabled:cursor-not-allowed ${
        soft
          ? 'bg-amber-500/5 border border-amber-500/20 hover:bg-amber-500/10'
          : 'bg-red-500/5 border border-red-500/20 hover:bg-red-500/10'
      }`}
    >
      <span className={`text-sm font-medium ${soft ? 'text-amber-400' : 'text-red-400'}`}>
        {label}
      </span>
      <span className="text-xs text-zinc-600">{sublabel}</span>
    </button>
  );
}
