import { EmailAuthCard } from '@/components/auth/EmailAuthCard';

export default function VendorLoginPage() {
  return (
    <main className="flex min-h-dvh flex-col justify-between bg-canvas px-4 py-8">
      <div className="text-center">
        <span className="inline-block rounded-full bg-appetite-soft px-3 py-1 text-[11px] font-black tracking-wide text-appetite uppercase">
          Santa · Partner Access
        </span>
      </div>

      <div className="my-auto py-6">
        <EmailAuthCard role="vendor" redirectTo="/vendor" />
      </div>

      <p className="text-center text-[11px] text-ink-muted">
        Bengaluru Partner Portal · Quick Post &amp; Counter PIN Verification
      </p>
    </main>
  );
}
