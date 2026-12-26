'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, Flame, Loader2, Store } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface EmailAuthCardProps {
  role: 'buyer' | 'vendor';
  redirectTo: string;
}

export function EmailAuthCard({ role, redirectTo }: EmailAuthCardProps) {
  const router = useRouter();
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [infoMsg, setInfoMsg] = useState<string | null>(null);

  const isVendor = role === 'vendor';

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setInfoMsg(null);

    if (!supabase) {
      setErrorMsg(
        'Supabase is not configured. Please check your .env.local keys.',
      );
      return;
    }

    if (!email.trim() || password.length < 6) {
      setErrorMsg('Enter a valid email and a password of at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'signin') {
        const { error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(error.message);
          setLoading(false);
          return;
        }
        router.replace(redirectTo);
        router.refresh();
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: email.trim(),
          password,
        });
        if (error) {
          setErrorMsg(error.message);
          setLoading(false);
          return;
        }

        if (data.session) {
          router.replace(redirectTo);
          router.refresh();
        } else {
          setInfoMsg(
            'Account created! Check your email to confirm, or sign in if email confirmation is disabled.',
          );
          setMode('signin');
          setLoading(false);
        }
      }
    } catch {
      setErrorMsg('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="w-full rounded-3xl border border-border-warm bg-surface p-6 shadow-sm">
      <div className="mb-5 text-center">
        <div
          className={`mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl text-white ${
            isVendor ? 'bg-appetite' : 'bg-urgency'
          }`}
        >
          {isVendor ? (
            <Store className="h-6 w-6" />
          ) : (
            <Flame className="h-6 w-6" />
          )}
        </div>
        <h1 className="text-xl font-black tracking-tight text-ink">
          {isVendor ? 'Santa Partner Portal' : 'Sign in to Santa'}
        </h1>
        <p className="mt-1 text-xs text-ink-muted">
          {isVendor
            ? 'Post Flash Drops & verify 4-digit pickup PINs'
            : 'Reserve 50–70% off Flash Drops for self-pickup'}
        </p>
      </div>

      {/* Sign In / Sign Up Tabs */}
      <div className="mb-5 grid grid-cols-2 gap-1.5 rounded-2xl bg-canvas p-1">
        <button
          type="button"
          onClick={() => {
            setMode('signin');
            setErrorMsg(null);
          }}
          className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
            mode === 'signin'
              ? 'bg-surface text-ink shadow-xs'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('signup');
            setErrorMsg(null);
          }}
          className={`rounded-xl py-2.5 text-xs font-extrabold transition ${
            mode === 'signup'
              ? 'bg-surface text-ink shadow-xs'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          Sign Up
        </button>
      </div>

      {errorMsg && (
        <div
          role="alert"
          className="mb-4 flex items-start gap-2 rounded-xl bg-urgency-soft px-3.5 py-2.5 text-xs font-bold text-urgency"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {infoMsg && (
        <div className="mb-4 rounded-xl bg-fresh-soft px-3.5 py-2.5 text-xs font-bold text-fresh">
          {infoMsg}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5">
        <div>
          <label
            htmlFor={`${role}-email`}
            className="mb-1 block text-xs font-bold text-ink-muted"
          >
            Email
          </label>
          <input
            id={`${role}-email`}
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={isVendor ? 'shop@bakery.in' : 'you@example.com'}
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-3 text-sm font-semibold text-ink focus:border-appetite focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor={`${role}-password`}
            className="mb-1 block text-xs font-bold text-ink-muted"
          >
            Password
          </label>
          <input
            id={`${role}-password`}
            type="password"
            required
            minLength={6}
            autoComplete={mode === 'signin' ? 'current-password' : 'new-password'}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            className="w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-3 text-sm font-semibold text-ink focus:border-appetite focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl py-3.5 text-sm font-extrabold text-white shadow-sm transition active:scale-[0.99] disabled:opacity-70 ${
            isVendor
              ? 'bg-appetite hover:bg-appetite-hover'
              : 'bg-urgency hover:bg-urgency-hover'
          }`}
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          {mode === 'signin' ? 'Sign In' : 'Create Account'}
        </button>
      </form>
    </div>
  );
}
