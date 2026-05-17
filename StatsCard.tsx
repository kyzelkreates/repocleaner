'use client';

import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  label: string;
  value: number | string;
  icon: LucideIcon;
  color?: string;
  sublabel?: string;
}

export default function StatsCard({
  label,
  value,
  icon: Icon,
  color = 'text-zinc-400',
  sublabel,
}: StatsCardProps) {
  return (
    <div className="glass rounded-2xl p-5 flex items-center gap-4">
      <div className={`w-10 h-10 rounded-xl bg-zinc-800/80 flex items-center justify-center flex-shrink-0 ${color}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div className="min-w-0">
        <div className="text-2xl font-bold text-white tabular-nums">{value}</div>
        <div className="text-xs text-zinc-500 truncate">{label}</div>
        {sublabel && (
          <div className="text-xs text-zinc-600 truncate mt-0.5">{sublabel}</div>
        )}
      </div>
    </div>
  );
}
