'use client';

import { useState } from 'react';
import { Camera, CheckCircle2, X } from 'lucide-react';
import { submitOrderIssue } from '@/lib/santaApi';

const ISSUE_REASONS = [
  'Item unavailable at counter',
  'Shop closed early',
  'Quality concern',
  'Other',
];

interface ReportIssueModalProps {
  orderId: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ReportIssueModal({
  orderId,
  isOpen,
  onClose,
}: ReportIssueModalProps) {
  const [reason, setReason] = useState(ISSUE_REASONS[0]);
  const [notes, setNotes] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoName, setPhotoName] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    await submitOrderIssue({
      orderId,
      note: `${reason}${notes ? `: ${notes}` : ''}`,
      photoFile,
    });
    setSubmitting(false);
    setSubmitted(true);
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setNotes('');
    setPhotoFile(null);
    setPhotoName(null);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-xs sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-issue-title"
    >
      <div className="w-full max-w-md rounded-3xl border border-border-warm bg-surface p-5 shadow-xl">
        <div className="flex items-center justify-between">
          <h2
            id="report-issue-title"
            className="text-base font-extrabold text-ink"
          >
            Report an issue
          </h2>
          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close modal"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-canvas text-ink-muted hover:text-ink"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div className="py-6 text-center">
            <CheckCircle2 className="mx-auto h-10 w-10 text-fresh" />
            <p className="mt-3 text-sm font-extrabold text-ink">
              Report received for #{orderId}
            </p>
            <p className="mt-1 text-xs text-ink-muted">
              Our Bengaluru support team will review this and issue an instant
              UPI refund if needed.
            </p>
            <button
              type="button"
              onClick={handleResetAndClose}
              className="mt-5 w-full rounded-2xl bg-ink py-3 text-xs font-bold text-white"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div>
              <p className="mb-2 text-xs font-bold text-ink-muted">
                What happened?
              </p>
              <div className="flex flex-wrap gap-2">
                {ISSUE_REASONS.map((item) => {
                  const active = reason === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setReason(item)}
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                        active
                          ? 'bg-appetite text-white'
                          : 'border border-border-warm bg-canvas text-ink'
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label
                htmlFor="issue-notes"
                className="mb-1.5 block text-xs font-bold text-ink-muted"
              >
                Details (optional)
              </label>
              <textarea
                id="issue-notes"
                rows={3}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Tell us briefly what went wrong at pickup..."
                className="w-full rounded-xl border border-border-warm bg-canvas px-3 py-2 text-xs text-ink placeholder:text-ink-muted/60 focus:border-appetite focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold text-ink-muted">
                Photo (optional)
              </label>
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-border-warm bg-canvas px-4 py-3 text-xs font-semibold text-ink-muted transition hover:border-appetite hover:text-ink">
                <Camera className="h-4 w-4 text-appetite" />
                <span>{photoName ?? 'Upload or snap a photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0] ?? null;
                    setPhotoFile(file);
                    setPhotoName(file ? file.name : null);
                  }}
                />
              </label>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-2xl bg-urgency py-3.5 text-xs font-extrabold text-white transition hover:bg-urgency-hover disabled:opacity-70"
            >
              {submitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
