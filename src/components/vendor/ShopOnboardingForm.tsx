'use client';

import { useState } from 'react';
import { AlertCircle, Loader2, Store } from 'lucide-react';
import {
  createVendorShop,
  type DbShopCategory,
  type VendorShop,
} from '@/lib/santaApi';

const CATEGORIES: { label: string; value: DbShopCategory }[] = [
  { label: 'Bakery', value: 'bakery' },
  { label: 'Cafe', value: 'cafe' },
  { label: 'Sweet Shop', value: 'sweets' },
  { label: 'Fruits & Veg', value: 'produce' },
  { label: 'Meals / Kitchen', value: 'meals' },
];

const NEIGHBORHOODS = ['Indiranagar', 'Koramangala', 'HSR Layout'];

interface ShopOnboardingFormProps {
  ownerId: string;
  onCreated: (shop: VendorShop) => void;
}

export function ShopOnboardingForm({
  ownerId,
  onCreated,
}: ShopOnboardingFormProps) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState<DbShopCategory>('bakery');
  const [neighborhood, setNeighborhood] = useState('Indiranagar');
  const [mapsUrl, setMapsUrl] = useState('');
  const [fssaiNumber, setFssaiNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!name.trim()) {
      setErrorMsg('Please enter your shop name.');
      return;
    }

    setLoading(true);
    const res = await createVendorShop({
      ownerId,
      name,
      category,
      neighborhood,
      mapsUrl,
      fssaiNumber,
    });
    setLoading(false);

    if (res.error || !res.shop) {
      setErrorMsg(res.error ?? 'Could not save shop. Please try again.');
      return;
    }

    onCreated(res.shop);
  };

  return (
    <div className="min-h-dvh bg-canvas px-4 py-6">
      <div className="rounded-3xl border border-border-warm bg-surface p-5 shadow-xs">
        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-appetite text-white">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-black text-ink">Set up your Shop</h1>
            <p className="text-xs text-ink-muted">
              Quick 1-step setup before posting your first Flash Drop
            </p>
          </div>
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

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="shop-name"
              className="mb-1.5 block text-xs font-extrabold text-ink-muted uppercase"
            >
              Shop Name *
            </label>
            <input
              id="shop-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Flour & Ember Bakehouse"
              className="w-full rounded-xl border-2 border-border-warm bg-canvas px-3.5 py-3 text-sm font-bold text-ink focus:border-appetite focus:outline-none"
            />
          </div>

          <div>
            <p className="mb-1.5 text-xs font-extrabold text-ink-muted uppercase">
              Category *
            </p>
            <div className="flex flex-wrap gap-2">
              {CATEGORIES.map((cat) => {
                const active = category === cat.value;
                return (
                  <button
                    key={cat.value}
                    type="button"
                    onClick={() => setCategory(cat.value)}
                    className={`min-h-[42px] rounded-xl border-2 px-3.5 text-xs font-extrabold transition ${
                      active
                        ? 'border-appetite bg-appetite text-white'
                        : 'border-border-warm bg-canvas text-ink'
                    }`}
                  >
                    {cat.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="mb-1.5 text-xs font-extrabold text-ink-muted uppercase">
              Neighborhood *
            </p>
            <div className="grid grid-cols-3 gap-2">
              {NEIGHBORHOODS.map((area) => {
                const active = neighborhood === area;
                return (
                  <button
                    key={area}
                    type="button"
                    onClick={() => setNeighborhood(area)}
                    className={`min-h-[44px] rounded-xl border-2 px-2 text-xs font-extrabold transition ${
                      active
                        ? 'border-ink bg-ink text-white'
                        : 'border-border-warm bg-canvas text-ink'
                    }`}
                  >
                    {area}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="shop-maps"
              className="mb-1.5 block text-xs font-extrabold text-ink-muted uppercase"
            >
              Google Maps Link
            </label>
            <input
              id="shop-maps"
              type="url"
              value={mapsUrl}
              onChange={(e) => setMapsUrl(e.target.value)}
              placeholder="https://maps.google.com/..."
              className="w-full rounded-xl border-2 border-border-warm bg-canvas px-3.5 py-3 text-sm font-semibold text-ink focus:border-appetite focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="shop-fssai"
              className="mb-1.5 block text-xs font-extrabold text-ink-muted uppercase"
            >
              FSSAI Number (Optional)
            </label>
            <input
              id="shop-fssai"
              type="text"
              value={fssaiNumber}
              onChange={(e) => setFssaiNumber(e.target.value)}
              placeholder="14-digit FSSAI license"
              className="w-full rounded-xl border-2 border-border-warm bg-canvas px-3.5 py-3 text-sm font-semibold text-ink focus:border-appetite focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-urgency to-appetite py-3.5 text-sm font-black text-white shadow-md transition active:scale-[0.99] disabled:opacity-75"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Save Shop &amp; Start Posting
          </button>
        </form>
      </div>
    </div>
  );
}
