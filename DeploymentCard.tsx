'use client';

import { useState } from 'react';
import { Trash2, ExternalLink, Clock } from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore, type VercelDeployment } from '@/lib/store';
import { deleteDeployment } from '@/lib/vercel';
import { timeAgo, deploymentStateColor, truncate } from '@/lib/helpers';
import DangerModal from './DangerModal';

interface DeploymentCardProps {
  deployment: VercelDeployment;
}

export default function DeploymentCard({ deployment }: DeploymentCardProps) {
  const { vercelToken, removeDeployment, selectedDeployments, toggleDeploymentSelection } =
    useStore();
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const selected = selectedDeployments.has(deployment.uid);

  async function handleDelete() {
    if (!vercelToken) return;
    setDeleting(true);
    try {
      await deleteDeployment(vercelToken, deployment.uid);
      removeDeployment(deployment.uid);
      toast.success('Deployment removed');
    } catch {
      toast.error('Failed to remove deployment');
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
        <div className="flex items-start gap-3 mb-2">
          <input
            type="checkbox"
            checked={selected}
            onChange={() => toggleDeploymentSelection(deployment.uid)}
            className="mt-1 w-4 h-4 rounded border-zinc-700 bg-zinc-900 accent-white flex-shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-white text-sm truncate max-w-[180px]">
                {deployment.name}
              </span>
              <span
                className={`text-xs px-2 py-0.5 rounded-md font-medium ${deploymentStateColor(
                  deployment.state
                )}`}
              >
                {deployment.state}
              </span>
              {deployment.target && (
                <span className="text-xs text-zinc-600 bg-zinc-800 px-1.5 py-0.5 rounded-md">
                  {deployment.target}
                </span>
              )}
            </div>
            {deployment.url && (
              <p className="text-xs text-zinc-600 mt-1 font-mono truncate">
                {truncate(deployment.url, 50)}
              </p>
            )}
          </div>
          {deployment.url && (
            <a
              href={`https://${deployment.url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-600 hover:text-white transition flex-shrink-0"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>

        <div className="flex items-center justify-between pl-7">
          <span className="flex items-center gap-1 text-xs text-zinc-600">
            <Clock className="w-3 h-3" /> {timeAgo(deployment.createdAt)}
          </span>
          <button
            onClick={() => setShowDeleteModal(true)}
            disabled={deleting}
            className="flex items-center gap-1.5 text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg transition disabled:opacity-50"
          >
            <Trash2 className="w-3.5 h-3.5" />
            {deleting ? 'Removing…' : 'Remove'}
          </button>
        </div>
      </div>

      <DangerModal
        isOpen={showDeleteModal}
        title="Remove deployment"
        description={`Remove deployment "${deployment.name}" (${deployment.state})?`}
        onConfirm={handleDelete}
        onClose={() => setShowDeleteModal(false)}
        confirmLabel="Remove Deployment"
      />
    </>
  );
}
