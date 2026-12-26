import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { EmailAuthCard } from '@/components/auth/EmailAuthCard';

interface BuyerLoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

export default async function BuyerLoginPage({
  searchParams,
}: BuyerLoginPageProps) {
  const { next } = await searchParams;
  const redirectTo = next && next.startsWith('/') ? next : '/';

  return (
    <main className="flex min-h-dvh flex-col justify-between bg-canvas px-4 py-6">
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-surface px-3 py-1.5 text-xs font-bold text-ink transition hover:border-appetite"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Drops
        </Link>
      </div>

      <div className="my-auto py-8">
        <EmailAuthCard role="buyer" redirectTo={redirectTo} />
      </div>

      <p className="text-center text-[11px] text-ink-muted">
        Self-pickup only · Instant UPI &amp; 4-digit Counter PIN
      </p>
    </main>
  );
}
