/**
 * Format a date relative to now (e.g. "3 days ago", "2 months ago").
 */
export function timeAgo(dateString: string | number): string {
  const date = typeof dateString === 'number' ? new Date(dateString) : new Date(dateString);
  const now = new Date();
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (seconds < 60) return `${seconds}s ago`;
  if (seconds < 3600) return `${Math.floor(seconds / 60)}m ago`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}h ago`;
  if (seconds < 2592000) return `${Math.floor(seconds / 86400)}d ago`;
  if (seconds < 31536000) return `${Math.floor(seconds / 2592000)}mo ago`;
  return `${Math.floor(seconds / 31536000)}y ago`;
}

/**
 * Format bytes to human-readable string.
 */
export function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

/**
 * Trigger a file download in the browser.
 */
export function downloadFile(content: string, filename: string, type = 'application/json'): void {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Truncate a string with ellipsis.
 */
export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.substring(0, maxLen) + '…';
}

/**
 * Get status color for Vercel deployment state.
 */
export function deploymentStateColor(state: string): string {
  switch (state) {
    case 'READY': return 'text-green-400 bg-green-400/10';
    case 'ERROR': return 'text-red-400 bg-red-400/10';
    case 'BUILDING': return 'text-yellow-400 bg-yellow-400/10';
    case 'QUEUED': return 'text-blue-400 bg-blue-400/10';
    case 'CANCELED': return 'text-zinc-400 bg-zinc-400/10';
    default: return 'text-zinc-400 bg-zinc-400/10';
  }
}
