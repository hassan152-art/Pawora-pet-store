import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { X } from 'lucide-react';
import { api } from '../api/client';
import type { PublicUser } from '../types/store';
import { PawMark } from './ProductArt';

interface AuthModalProps {
  open: boolean;
  initialMode?: 'login' | 'signup';
  onClose: () => void;
  onSuccess: (user: PublicUser) => void;
}

export function AuthModal({ open, initialMode = 'login', onClose, onSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const switchMode = (next: 'login' | 'signup') => {
    setMode(next);
    setError('');
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user =
        mode === 'login'
          ? await api.login({ email: email.trim(), password })
          : await api.signup({
              name: name.trim(),
              email: email.trim(),
              phone: phone.trim(),
              password,
            });
      setPassword('');
      onSuccess(user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50 flex items-end justify-center p-2 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-label="Account sign in">
          <motion.button
            type="button"
            aria-label="Close modal"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#261F2E]/50 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 8 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="relative z-10 max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-[28px] bg-white p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] shadow-2xl sm:p-8"
          >
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-[#685D75] hover:bg-[#FAF2F6]"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="flex items-center gap-2.5">
              <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#FCE4EA]">
                <PawMark className="h-5 w-5 text-[#7856A6]" />
              </span>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#261F2E]">
                  {mode === 'login' ? 'Welcome back' : 'Create your account'}
                </h2>
                <p className="text-xs text-[#685D75]">
                  {mode === 'login'
                    ? 'Sign in to checkout faster and track orders'
                    : 'Join Pawora for easy orders & history'}
                </p>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-2 rounded-full bg-[#F5EEF8] p-1">
              <button
                type="button"
                onClick={() => switchMode('login')}
                className={`rounded-full py-2 text-sm font-bold transition ${
                  mode === 'login' ? 'bg-white text-[#5E3E8C] shadow-sm' : 'text-[#685D75]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => switchMode('signup')}
                className={`rounded-full py-2 text-sm font-bold transition ${
                  mode === 'signup' ? 'bg-white text-[#5E3E8C] shadow-sm' : 'text-[#685D75]'
                }`}
              >
                Sign Up
              </button>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-3.5">
              {mode === 'signup' && (
                <>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4F445C]">Full Name</label>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ayesha Khan"
                      className="h-11 w-full rounded-xl border border-[#E6DAE4] px-3.5 text-sm focus:border-[#7856A6] focus:outline-none focus:ring-2 focus:ring-[#7856A6]/15"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-bold text-[#4F445C]">Phone</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="0300-1234567"
                      className="h-11 w-full rounded-xl border border-[#E6DAE4] px-3.5 text-sm focus:border-[#7856A6] focus:outline-none focus:ring-2 focus:ring-[#7856A6]/15"
                    />
                  </div>
                </>
              )}

              <div>
                <label className="mb-1 block text-xs font-bold text-[#4F445C]">Email</label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 w-full rounded-xl border border-[#E6DAE4] px-3.5 text-sm focus:border-[#7856A6] focus:outline-none focus:ring-2 focus:ring-[#7856A6]/15"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[#4F445C]">Password</label>
                <input
                  type="password"
                  required
                  minLength={mode === 'signup' ? 6 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={mode === 'signup' ? 'At least 6 characters' : 'Your password'}
                  className="h-11 w-full rounded-xl border border-[#E6DAE4] px-3.5 text-sm focus:border-[#7856A6] focus:outline-none focus:ring-2 focus:ring-[#7856A6]/15"
                />
              </div>

              {error && (
                <p className="rounded-xl bg-[#FCE4EA] px-3.5 py-2.5 text-xs font-semibold text-[#9E2A47]">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={loading}
                className="mt-2 h-12 w-full rounded-full bg-[#7856A6] text-sm font-bold text-white shadow-sm transition hover:bg-[#5E3E8C] disabled:opacity-60"
              >
                {loading ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
