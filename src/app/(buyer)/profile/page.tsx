'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { LogOut, Mail, Sparkles, User } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { fetchBuyerOrders } from '@/lib/santaApi';
import { BuyerBottomNav } from '@/components/buyer/BuyerBottomNav';

export default function BuyerProfilePage() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [totalSaved, setTotalSaved] = useState<number>(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadProfile() {
      if (!supabase) {
        setLoaded(true);
        return;
      }

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!active) return;

      if (user) {
        setEmail(user.email ?? 'Buyer');
        const orders = await fetchBuyerOrders(user.id);
        if (!active) return;
        const saved = orders
          .filter((o) => o.order.status === 'PICKED_UP')
          .reduce((sum, o) => sum + o.order.savedInr, 0);
        setTotalSaved(saved);
      }
      setLoaded(true);
    }

    void loadProfile();
    return () => {
      active = false;
    };
  }, []);

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setEmail(null);
    setTotalSaved(0);
    router.refresh();
  };

  return (
    <div className="flex min-h-dvh flex-col bg-canvas">
      <header className="sticky top-0 z-30 border-b border-border-warm bg-canvas/95 px-4 py-3.5 backdrop-blur-md">
        <h1 className="text-lg font-black tracking-tight text-ink">Profile</h1>
      </header>

      <main className="flex flex-1 flex-col px-4 py-6">
        {!loaded ? (
          <p className="py-12 text-center text-xs font-semibold text-ink-muted">
            Loading profile...
          </p>
        ) : email ? (
          <div className="space-y-4">
            <section className="rounded-2xl border border-border-warm bg-surface p-5 shadow-xs">
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-appetite-soft text-appetite">
                  <User className="h-6 w-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-ink-muted uppercase">
                    Signed in as
                  </p>
                  <p className="mt-0.5 flex items-center gap-1.5 truncate text-sm font-extrabold text-ink">
                    <Mail className="h-3.5 w-3.5 shrink-0 text-appetite" />
                    {email}
                  </p>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-border-warm bg-gold-soft/70 p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-extrabold tracking-wide text-ink-muted uppercase">
                    Total Saved with Santa
                  </p>
                  <p className="mt-1 text-3xl font-black text-ink">
                    ₹{totalSaved}
                  </p>
                </div>
                <Sparkles className="h-8 w-8 text-appetite" />
              </div>
            </section>

            <button
              type="button"
              onClick={handleSignOut}
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-border-warm bg-surface py-3 text-xs font-extrabold text-urgency transition hover:border-urgency"
            >
              <LogOut className="h-4 w-4" />
              Sign Out
            </button>
          </div>
        ) : (
          <div className="my-auto rounded-3xl border border-border-warm bg-surface p-6 text-center shadow-xs">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-urgency-soft text-urgency">
              <User className="h-6 w-6" />
            </div>
            <h2 className="mt-3 text-lg font-black text-ink">
              Sign in to Santa
            </h2>
            <p className="mt-1 text-xs text-ink-muted">
              Track your pickup passes, 4-digit PINs, and total savings across
              Bengaluru.
            </p>
            <Link
              href="/login?next=/profile"
              className="mt-5 inline-block w-full rounded-2xl bg-urgency py-3.5 text-xs font-extrabold text-white"
            >
              Sign In / Create Account
            </Link>
          </div>
        )}
      </main>

      <BuyerBottomNav activeTab="profile" />
    </div>
  );
}
