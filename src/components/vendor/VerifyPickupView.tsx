'use client';

import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Delete,
  QrCode,
  ShieldCheck,
} from 'lucide-react';
import { verifyAndRedeemPin } from '@/lib/santaApi';

interface VerifyPickupViewProps {
  shopId: string;
}

export function VerifyPickupView({ shopId }: VerifyPickupViewProps) {
  const [pin, setPin] = useState<string>('');
  const [isVerifying, setIsVerifying] = useState<boolean>(false);
  const [result, setResult] = useState<{ ok: boolean; message: string } | null>(
    null,
  );
  const [scanNotice, setScanNotice] = useState<boolean>(false);

  const handleDigit = (digit: string) => {
    setResult(null);
    setPin((prev) => (prev.length < 4 ? prev + digit : prev));
  };

  const handleBackspace = () => {
    setResult(null);
    setPin((prev) => prev.slice(0, -1));
  };

  const handleClear = () => {
    setResult(null);
    setPin('');
  };

  const handleMarkPickedUp = async () => {
    if (pin.length !== 4 || isVerifying) return;
    setIsVerifying(true);
    try {
      const res = await verifyAndRedeemPin(shopId, pin);
      setResult(res);
      if (res.ok) {
        setPin('');
      }
    } catch {
      setResult({
        ok: false,
        message: 'Network error while verifying PIN. Please try again.',
      });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="space-y-4 px-4 py-4 pb-10">
      {/* QR Scan Placeholder Button */}
      <button
        type="button"
        onClick={() => setScanNotice((prev) => !prev)}
        className="flex min-h-[56px] w-full items-center justify-center gap-2.5 rounded-2xl border-2 border-ink bg-surface px-4 py-3 text-sm font-black text-ink transition active:scale-[0.99]"
      >
        <QrCode className="h-5 w-5 text-appetite" />
        Scan Customer QR Pass
      </button>

      {scanNotice && (
        <div className="rounded-xl bg-gold-soft px-3.5 py-2.5 text-center text-xs font-bold text-ink">
          Camera QR scanner ready for live device — or enter the 4-digit PIN
          below.
        </div>
      )}

      {/* 4-Digit PIN Display Box */}
      <div className="rounded-2xl border-2 border-border-warm bg-canvas p-4 text-center">
        <p className="text-xs font-extrabold tracking-widest text-ink-muted uppercase">
          Enter 4-Digit Pickup PIN
        </p>

        <div className="mt-3 grid grid-cols-4 gap-2.5">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`flex h-16 items-center justify-center rounded-xl border-2 bg-surface font-mono text-3xl font-black ${
                pin[idx]
                  ? 'border-appetite text-ink'
                  : 'border-border-warm text-ink-muted/30'
              }`}
            >
              {pin[idx] ?? '•'}
            </div>
          ))}
        </div>
      </div>

      {result && (
        <div
          className={`flex items-center gap-2 rounded-2xl px-4 py-3.5 text-xs font-extrabold ${
            result.ok
              ? 'bg-fresh-soft text-fresh'
              : 'bg-urgency-soft text-urgency'
          }`}
        >
          {result.ok ? (
            <CheckCircle2 className="h-5 w-5 shrink-0" />
          ) : (
            <AlertCircle className="h-5 w-5 shrink-0" />
          )}
          <span>{result.message}</span>
        </div>
      )}

      {/* Huge Numeric Keypad */}
      <div className="grid grid-cols-3 gap-2.5">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
          <button
            key={digit}
            type="button"
            onClick={() => handleDigit(digit)}
            className="flex h-16 items-center justify-center rounded-2xl border-2 border-border-warm bg-surface text-2xl font-black text-ink shadow-xs transition active:scale-95 active:bg-canvas"
          >
            {digit}
          </button>
        ))}

        <button
          type="button"
          onClick={handleClear}
          className="flex h-16 items-center justify-center rounded-2xl border-2 border-border-warm bg-canvas text-xs font-black tracking-wide text-ink-muted uppercase active:scale-95"
        >
          Clear
        </button>

        <button
          type="button"
          onClick={() => handleDigit('0')}
          className="flex h-16 items-center justify-center rounded-2xl border-2 border-border-warm bg-surface text-2xl font-black text-ink shadow-xs transition active:scale-95 active:bg-canvas"
        >
          0
        </button>

        <button
          type="button"
          onClick={handleBackspace}
          aria-label="Backspace"
          className="flex h-16 items-center justify-center rounded-2xl border-2 border-border-warm bg-canvas text-ink active:scale-95"
        >
          <Delete className="h-6 w-6" />
        </button>
      </div>

      {/* Big MARK PICKED UP CTA */}
      <button
        type="button"
        disabled={pin.length !== 4 || isVerifying}
        onClick={handleMarkPickedUp}
        className="flex min-h-[58px] w-full items-center justify-center gap-2 rounded-2xl bg-urgency py-4 text-base font-black tracking-wide text-white shadow-md transition hover:bg-urgency-hover active:scale-[0.99] disabled:bg-border-warm disabled:text-ink-muted disabled:shadow-none"
      >
        <ShieldCheck className="h-5 w-5" />
        {isVerifying ? 'VERIFYING...' : 'MARK PICKED UP'}
      </button>
    </div>
  );
}
