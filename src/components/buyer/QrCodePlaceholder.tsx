interface QrCodePlaceholderProps {
  value: string;
}

const MATRIX_SIZE = 21;

function isFinderCell(r: number, c: number): boolean {
  const inTopLeft = r < 7 && c < 7;
  const inTopRight = r < 7 && c >= MATRIX_SIZE - 7;
  const inBottomLeft = r >= MATRIX_SIZE - 7 && c < 7;
  if (!inTopLeft && !inTopRight && !inBottomLeft) return false;

  const lr = r >= MATRIX_SIZE - 7 ? r - (MATRIX_SIZE - 7) : r;
  const lc = c >= MATRIX_SIZE - 7 ? c - (MATRIX_SIZE - 7) : c;
  if (lr === 0 || lr === 6 || lc === 0 || lc === 6) return true;
  if (lr >= 2 && lr <= 4 && lc >= 2 && lc <= 4) return true;
  return false;
}

function isDataModule(r: number, c: number, seed: number): boolean {
  // Leave center clear for Santa badge
  if (r >= 8 && r <= 12 && c >= 8 && c <= 12) return false;
  if (
    (r < 8 && c < 8) ||
    (r < 8 && c >= MATRIX_SIZE - 8) ||
    (r >= MATRIX_SIZE - 8 && c < 8)
  ) {
    return false;
  }
  const hash = (r * 31 + c * 17 + seed) % 7;
  return hash === 0 || hash === 2 || hash === 5;
}

export function QrCodePlaceholder({ value }: QrCodePlaceholderProps) {
  const seed = value
    .split('')
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);

  return (
    <div className="relative inline-flex items-center justify-center rounded-2xl border border-border-warm bg-white p-3.5 shadow-xs">
      <svg
        width="168"
        height="168"
        viewBox={`0 0 ${MATRIX_SIZE} ${MATRIX_SIZE}`}
        role="img"
        aria-label={`Scannable QR pass for ${value}`}
        className="block"
      >
        <rect width={MATRIX_SIZE} height={MATRIX_SIZE} fill="#FFFFFF" />
        {Array.from({ length: MATRIX_SIZE }).map((_, r) =>
          Array.from({ length: MATRIX_SIZE }).map((__, c) => {
            const filled = isFinderCell(r, c) || isDataModule(r, c, seed);
            if (!filled) return null;
            return (
              <rect
                key={`${r}-${c}`}
                x={c}
                y={r}
                width={0.92}
                height={0.92}
                rx={0.15}
                fill="#1A1A1A"
              />
            );
          }),
        )}
      </svg>

      {/* Center Santa Mark */}
      <span className="absolute flex h-8 w-8 items-center justify-center rounded-lg bg-urgency text-xs font-black text-white shadow-sm ring-2 ring-white">
        S
      </span>
    </div>
  );
}
