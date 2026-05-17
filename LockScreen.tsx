'use client';

import { useState, useEffect } from 'react';
import { Lock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import toast from 'react-hot-toast';
import { vaultExists, createVault, unlockVault } from '@/lib/vault';
import { useStore } from '@/lib/store';

export default function LockScreen() {
  const { unlock } = useStore();
  const [isSetup, setIsSetup] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [shaking, setShaking] = useState(false);

  // Setup form
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [githubToken, setGithubToken] = useState('');
  const [vercelToken, setVercelToken] = useState('');

  // Unlock form
  const [unlockPassword, setUnlockPassword] = useState('');

  // Show/hide password
  const [showPw, setShowPw] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [showGithub, setShowGithub] = useState(false);
  const [showVercel, setShowVercel] = useState(false);
  const [showUnlock, setShowUnlock] = useState(false);

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setMounted(true);
    setIsSetup(!vaultExists());
  }, []);

  function triggerShake() {
    setShaking(true);
    setTimeout(() => setShaking(false), 500);
  }

  async function handleSetup(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) {
      toast.error('Password must be at least 8 characters');
      triggerShake();
      return;
    }
    if (password !== confirmPassword) {
      toast.error('Passwords do not match');
      triggerShake();
      return;
    }
    if (!githubToken.trim()) {
      toast.error('GitHub token is required');
      triggerShake();
      return;
    }
    if (!vercelToken.trim()) {
      toast.error('Vercel token is required');
      triggerShake();
      return;
    }

    setLoading(true);
    try {
      createVault(password, githubToken.trim(), vercelToken.trim());
      const creds = unlockVault(password);
      if (creds) {
        unlock(creds.githubToken, creds.vercelToken);
        toast.success('Vault created! Welcome aboard 🔐');
      }
    } catch {
      toast.error('Failed to create vault');
      triggerShake();
    } finally {
      setLoading(false);
    }
  }

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const creds = unlockVault(unlockPassword);
      if (!creds) {
        toast.error('Invalid password');
        triggerShake();
        setUnlockPassword('');
        return;
      }
      unlock(creds.githubToken, creds.vercelToken);
      toast.success('Vault unlocked ✓');
    } catch {
      toast.error('Failed to unlock vault');
      triggerShake();
    } finally {
      setLoading(false);
    }
  }

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      {/* Background grid */}
      <div
        className="fixed inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div
        className={`relative w-full max-w-md ${shaking ? 'animate-[shake_0.4s_ease-in-out]' : ''}`}
        style={shaking ? { animation: 'shake 0.4s ease-in-out' } : {}}
      >
        {/* Glow effect */}
        <div className="absolute -inset-1 rounded-3xl bg-gradient-to-b from-zinc-700/30 to-transparent blur-xl pointer-events-none" />

        <div className="relative glass rounded-2xl p-8 shadow-2xl">
          {/* Icon + Title */}
          <div className="flex flex-col items-center mb-8">
            <div className="w-16 h-16 rounded-2xl bg-zinc-800 border border-zinc-700 flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Repo Cleaner</h1>
            <p className="text-zinc-500 text-sm mt-1">
              {isSetup ? 'Create your encrypted vault' : 'Enter your master password'}
            </p>
          </div>

          {isSetup ? (
            <form onSubmit={handleSetup} className="space-y-4">
              <div>
                <label className="text-xs text-zinc-500 uppercase tracking-wider mb-1.5 block">
                  Master Password
                </label>
                <div className="relative">
                  <input
                    type={showPw ? 'text' : 'password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-700 pr-12 transition"
                    required
                    minLength={8}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw(!showPw)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                  >
                    {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs text-zinc-500 uppercase tracking-wider mb-1.5 block">
                  Confirm Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Repeat password"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-700 pr-12 transition"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div className="border-t border-zinc-800 pt-4">
                <div>
                  <label className="text-xs text-zinc-500 uppercase tracking-wider mb-1.5 block">
                    GitHub Personal Access Token
                  </label>
                  <div className="relative">
                    <input
                      type={showGithub ? 'text' : 'password'}
                      value={githubToken}
                      onChange={(e) => setGithubToken(e.target.value)}
                      placeholder="ghp_xxxxxxxxxxxx"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-700 pr-12 transition font-mono text-sm"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowGithub(!showGithub)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                    >
                      {showGithub ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  <p className="text-xs text-zinc-600 mt-1">Needs: repo, delete_repo scopes</p>
                </div>

                <div className="mt-4">
                  <label className="text-xs text-zinc-500 uppercase tracking-wider mb-1.5 block">
                    Vercel API Token
                  </label>
                  <div className="relative">
                    <input
                      type={showVercel ? 'text' : 'password'}
                      value={vercelToken}
                      onChange={(e) => setVercelToken(e.target.value)}
                      placeholder="xxxxxxxxxxxxxxxxxxx"
                      className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-700 pr-12 transition font-mono text-sm"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowVercel(!showVercel)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                    >
                      {showVercel ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-white text-black font-semibold rounded-xl py-3 flex items-center justify-center gap-2 hover:bg-zinc-200 transition disabled:opacity-50 disabled:cursor-not-allowed mt-2"
              >
                <ShieldCheck className="w-4 h-4" />
                {loading ? 'Creating Vault…' : 'Create Vault'}
              </button>

              <p className="text-center text-xs text-zinc-600 mt-4">
                All tokens are encrypted locally. Nothing leaves your device.
              </p>
            </form>
          ) : (
            <form onSubmit={handleUnlock} className="space-y-4">
              <div>
                <label className="text-xs text-zinc-500 uppercase tracking-wider mb-1.5 block">
                  Master Password
                </label>
                <div className="relative">
                  <input
                    type={showUnlock ? 'text' : 'password'}
                    value={unlockPassword}
                    onChange={(e) => setUnlockPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-4 py-3 text-white placeholder-zinc-600 focus:outline-none focus:border-zinc-600 focus:ring-1 focus:ring-zinc-700 pr-12 transition"
                    required
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowUnlock(!showUnlock)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                  >
                    {showUnlock ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-white text-black font-semibold rounded-xl py-3 flex items-center justify-center gap-2 hover:bg-zinc-200 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Lock className="w-4 h-4" />
                {loading ? 'Unlocking…' : 'Unlock Vault'}
              </button>
            </form>
          )}
        </div>

        <p className="text-center text-xs text-zinc-700 mt-6">
          Local-first · AES encrypted · No cloud storage
        </p>
      </div>

      <style jsx global>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20% { transform: translateX(-8px); }
          40% { transform: translateX(8px); }
          60% { transform: translateX(-8px); }
          80% { transform: translateX(4px); }
        }
      `}</style>
    </div>
  );
}
