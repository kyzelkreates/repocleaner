'use client';

import { useStore } from '@/lib/store';
import LockScreen from '@/components/LockScreen';
import Dashboard from '@/components/Dashboard';

export default function Home() {
  const { locked } = useStore();

  return locked ? <LockScreen /> : <Dashboard />;
}
