'use client';

import { useState } from 'react';
import { Trash2, ExternalLink, Clock, Globe } from 'lucide-react';
import toast from 'react-hot-toast';
import { useStore, type VercelProject } from '@/lib/store';
import { deleteProject } from '@/lib/vercel';
import { timeAgo, deploymentStateColor } from '@/lib/helpers';
import DangerModal from './DangerModal';

interface ProjectCardProps {
  project: VercelProject;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const { vercelToken, removeProject, deployments } = useStore();
  const [deleting, setDeleting] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const projectDeployments = deployments.filter((d) => d.name === project.name);
  const latestDeployment = projectDeployments[0];

  async function handleDelete() {
    if (!vercelToken) return;
    setDeleting(true);
    try {
      await deleteProject(vercelToken, project.id);
      removeProject(project.id);
      toast.success(`Deleted project ${project.name}`);
    } catch {
      toast.error(`Failed to delete ${project.name}`);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <div className="glass rounded-2xl p-4">
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-semibold text-white text-sm truncate max-w-[200px]">
                {project.name}
              </span>
              {project.framework && (
                <span className="text-xs text-zinc-500 bg-zinc-800 px-1.5 py-0.5 rounded-md">
                  {project.framework}
                </span>
              )}
            </div>
          </div>
          {latestDeployment?.url && (
            <a
              href={`https://${latestDeployment.url}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-zinc-600 hover:text-white transition flex-shrink-0"
            >
              <ExternalLink className="w-4 h-4" />
            </a>
          )}
        </div>

        {/* Stats row */}
        <div className="flex items-center gap-3 text-xs text-zinc-600 mb-3">
          <span className="flex items-center gap-1">
            <Clock className="w-3 h-3" /> {timeAgo(project.updatedAt)}
          </span>
          <span className="flex items-center gap-1">
            <Globe className="w-3 h-3" /> {projectDeployments.length} deploys
          </span>
          {latestDeployment && (
            <span
              className={`px-2 py-0.5 rounded-md font-medium ${deploymentStateColor(
                latestDeployment.state
              )}`}
            >
              {latestDeployment.state}
            </span>
          )}
        </div>

        <button
          onClick={() => setShowDeleteModal(true)}
          disabled={deleting}
          className="flex items-center gap-1.5 text-xs bg-red-500/10 hover:bg-red-500/20 text-red-400 border border-red-500/20 px-3 py-1.5 rounded-lg transition disabled:opacity-50"
        >
          <Trash2 className="w-3.5 h-3.5" />
          {deleting ? 'Deleting…' : 'Delete Project'}
        </button>
      </div>

      <DangerModal
        isOpen={showDeleteModal}
        title={`Delete ${project.name}`}
        description="This will permanently delete the Vercel project and all its deployments."
        onConfirm={handleDelete}
        onClose={() => setShowDeleteModal(false)}
        confirmLabel="Delete Project"
      />
    </>
  );
}
