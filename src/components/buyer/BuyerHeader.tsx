'use client';

import { useState } from 'react';
import { Bell, ChevronDown, MapPin } from 'lucide-react';
import type { Neighborhood } from '@/types/santa';

export type NeighborhoodFilter = Neighborhood | 'All Nearby';

const NEIGHBORHOOD_OPTIONS: { label: string; value: NeighborhoodFilter }[] = [
  { label: 'Indiranagar', value: 'Indiranagar' },
  { label: 'Koramangala', value: 'Koramangala' },
  { label: 'HSR Layout', value: 'HSR Layout' },
  { label: 'All Nearby', value: 'All Nearby' },
];

interface BuyerHeaderProps {
  selectedNeighborhood: NeighborhoodFilter;
  onSelectNeighborhood: (value: NeighborhoodFilter) => void;
}

export function BuyerHeader({
  selectedNeighborhood,
  onSelectNeighborhood,
}: BuyerHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 border-b border-border-warm bg-canvas/95 px-4 py-3 backdrop-blur-md">
      <div className="flex items-center justify-between gap-2">
        {/* Minimalist Santa Wordmark */}
        <div className="flex items-center gap-1.5">
          <span className="text-xl font-black tracking-tight text-ink">
            Santa
          </span>
          <span
            className="h-2 w-2 rounded-full bg-urgency"
            aria-hidden="true"
          />
        </div>

        {/* Compact Neighborhood Selector Pill */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-border-warm bg-surface px-3 py-1.5 text-xs font-semibold text-ink shadow-xs transition hover:border-appetite/50"
            aria-expanded={menuOpen}
            aria-label="Select neighborhood"
          >
            <MapPin className="h-3.5 w-3.5 text-urgency" />
            <span>{selectedNeighborhood}</span>
            <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
          </button>

          {menuOpen && (
            <div
              className="absolute left-1/2 z-40 mt-2 w-44 -translate-x-1/2 rounded-xl border border-border-warm bg-surface p-1.5 shadow-lg"
              role="menu"
            >
              {NEIGHBORHOOD_OPTIONS.map((option) => {
                const isSelected = selectedNeighborhood === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      onSelectNeighborhood(option.value);
                      setMenuOpen(false);
                    }}
                    className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs font-semibold transition ${
                      isSelected
                        ? 'bg-appetite-soft text-appetite'
                        : 'text-ink hover:bg-canvas'
                    }`}
                  >
                    <span>{option.label}</span>
                    {isSelected && (
                      <span className="h-1.5 w-1.5 rounded-full bg-appetite" />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Notification Bell */}
        <button
          type="button"
          aria-label="Drop alerts"
          className="relative flex h-9 w-9 items-center justify-center rounded-full border border-border-warm bg-surface text-ink transition hover:border-appetite/40"
        >
          <Bell className="h-4 w-4" />
          <span
            className="absolute top-2 right-2.5 h-2 w-2 rounded-full bg-urgency ring-2 ring-surface"
            aria-hidden="true"
          />
        </button>
      </div>
    </header>
  );
}
