'use client';

import { useState } from 'react';
import {
  Archive,
  Trash2,
  ExternalLink,
  Lock,
  Unlock,
  Clock,
  Star,
  AlertCircle,
  PackageOpen,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore, type GitHubRepo } from '@/lib/store';
import { archiveRepo, deleteRepo, isInactive, isEmpty } from '@/lib/github';
import { timeAgo } from '@/lib/helpers';
import DangerModal from './DangerModal';

interface RepoCardProps {
  repo: GitHubRepo;
}

export default function RepoCard({ repo }: RepoCardProps) {
  const { githubToken, updateRepo, removeRepo, selectedRepos, toggleRepoSelection } = useStore();
  const [archiving, setArchiving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const inactive = isInactive(repo);
  const empty = isEmpty(repo);
  const selected = selectedRepos.has(repo.id);

  async function handleArchive() {
    if (!githubToken) return;
    setArchiving(true);
    try {
      const updated = await archiveRepo(githubToken, repo.owner.login, repo.name);
      updateRepo(repo.id, { ...updated, archived: true });
      toast.success(`Archived ${repo.name}`);
    } catch {
      toast.error(`Failed to archive ${repo.name}`);
    } finally {
      setArchiving(false);
    }
  }

  async function handleDelete() {
    if (!githubToken) return;
    setDeleting(true);
    try {
      await deleteRepo(githubToken, repo.owner.login, repo.name);
      removeRepo(repo.id);
      toast.success(`Deleted ${repo.name}`);
    } catch {
      toast.error(`Failed to delete ${repo.name}`);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div
        className={`glass rounded-2xl p-4 transition-all ${
          selected ? 'ring-2 ring-white/20 bg-zinc-800/60' : ''
        }`}
      >
        {/* Top row */}
        <div className="flex items-start gap-3 mb-3">
          <input
            type="checkbox"
            checked={selected}
            onChange={() => toggleRepoSelection(repo.id)}
            className="mt-1 w-4 h-4 rounded border-zinc-700 bg-zinc-900 accent-white flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-white text-sm truncate max-w-[200px]">
                {repo.name}
              </span>
              {repo.private ? (
                <span className="flex items-center gap-1 text-xs text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded-md">
                  <Lock className="w-3 h-3" /> Private
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded-md">
                  <Unlock className="w-3 h-3" /> Public
                </span>
              )}
              {repo.archived && (
                <span className="text-xs text-amber-400 bg-amber-400/10 border border-amber-400/20 px-1.5 py-0.5 rounded-md">
                  Archived
                </span>
              )}
              {inactive && !repo.archived && (
                <span className="flex items-center gap-1 text-xs text-red-400 bg-red-400/10 border border-red-400/20 px-1.5 py-0.5 rounded-md">
                  <AlertCircle className="w-3 h-3" /> Inactive
                </span>
              )}
              {empty && (
                <span className="flex items-center gap-1 text-xs text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded-md">
                  <PackageOpen className="w-3 h-3" /> Empty
                </span>
              )}
            </div>
            {repo.description && (
              <p className="text-xs text-zinc-500 mt-1 line-clamp-2">{repo.description}</p>
            )}
          </div>
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-zinc-600 hover:text-white transition flex-shrink-0"
          >
            <ExternalLink className="w-4 h-4" />
          </a>
        </div>

        {/* Meta row */}
        <div className="flex items-center gap-3 text-xs text-zinc-600 mb-3 pl-7">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" /> {timeAgo(repo.updated_at)}
          </span>
          {repo.language && (
            <span className="text-zinc-500">{repo.language}</span>
          )}
          {repo.stargazers_count > 0 && (
            <span className="flex items-center gap-1">
              <Star className="w-3 h-3" /> {repo.stargazers_count}
            </span>
          )}
        </div>

        {/* Actions */}
        <div className="flex gap-2 pl-7">
          {!repo.archived && (
            <button
              onClick={handleArchive}
              disabled={archiving}
              className="flex items-center gap-1.5 text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 px-3 py-1.5 rounded-lg transition disabled:opacity-50"
            >
              <Archive className="w-3.5 h-3.5" />
              {archiving ? 'Archiving…' : 'Archive'}
            </button>
          )}
          <button
            onClick={() => setShowDeleteModal(true)}
            disabled={deleting}
            className="flex items-center gap-1.5 text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg transition disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
        </div>
      </div>

      <DangerModal
        isOpen={showDeleteModal}
        title={`Delete ${repo.name}`}
        description="This will permanently delete the repository and all its data from GitHub."
        onConfirm={handleDelete}
        onClose={() => setShowDeleteModal(false)}
        confirmLabel="Delete Repository"
      />
    </>
  );
}
