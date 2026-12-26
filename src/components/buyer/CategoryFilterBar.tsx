'use client';

import type { VendorCategory } from '@/types/santa';

export type CategoryFilter = 'All Drops' | VendorCategory;

const FILTER_PILLS: { label: string; value: CategoryFilter }[] = [
  { label: 'All Drops', value: 'All Drops' },
  { label: 'Bakeries', value: 'Bakery' },
  { label: 'Cafes', value: 'Cafe' },
  { label: 'Sweets', value: 'Sweet Shop' },
  { label: 'Fresh Produce', value: 'Fruits & Veg' },
  { label: 'Meals', value: 'Meals' },
];

interface CategoryFilterBarProps {
  selectedCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
}

export function CategoryFilterBar({
  selectedCategory,
  onSelectCategory,
}: CategoryFilterBarProps) {
  return (
    <nav
      aria-label="Flash drop categories"
      className="no-scrollbar flex gap-2 overflow-x-auto px-4 py-3"
    >
      {FILTER_PILLS.map((pill) => {
        const isActive = selectedCategory === pill.value;
        return (
          <button
            key={pill.value}
            type="button"
            onClick={() => onSelectCategory(pill.value)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-bold transition ${
              isActive
                ? 'bg-appetite text-white shadow-xs'
                : 'border border-border-warm bg-surface text-ink hover:border-appetite/40'
            }`}
          >
            {pill.label}
          </button>
        );
      })}
    </nav>
  );
}
