'use client';

import { useState } from 'react';
import {
  Camera,
  CheckCircle2,
  Croissant,
  Minus,
  Plus,
  Sparkles,
  Utensils,
} from 'lucide-react';
import { publishVendorDeal } from '@/lib/santaApi';

export type DropMode = 'KITCHENS_PICK' | 'EXACT_ITEM';
export type VendorCondition = 'Fresh Lot' | 'Best Today' | 'Imperfect';

export interface VendorDropItem {
  id: string;
  title: string;
  mode: DropMode;
  condition: VendorCondition;
  originalPriceInr: number;
  flashPriceInr: number;
  quantity: number;
  pickupWindow: string;
  status: 'LIVE' | 'PAUSED' | 'SOLD_OUT';
  photoPreviewUrl?: string;
}

const PRESET_ITEMS: {
  id: string;
  label: string;
  emoji: string;
  defaultTitle: string;
  defaultOriginal: number;
  defaultFlash: number;
  defaultQty: number;
  mode: DropMode;
}[] = [
  {
    id: 'croissant',
    label: 'Croissant',
    emoji: '🥐',
    defaultTitle: "Kitchen's Pick Pastry Box (4 pcs)",
    defaultOriginal: 299,
    defaultFlash: 89,
    defaultQty: 4,
    mode: 'KITCHENS_PICK',
  },
  {
    id: 'sweet-box',
    label: 'Sweet Box',
    emoji: '🍮',
    defaultTitle: 'Fresh Ghee Sweet Box (500g)',
    defaultOriginal: 520,
    defaultFlash: 179,
    defaultQty: 5,
    mode: 'KITCHENS_PICK',
  },
  {
    id: 'tomato',
    label: 'Tomato',
    emoji: '🍅',
    defaultTitle: 'Farm Fresh Tomato Lot (2 kg)',
    defaultOriginal: 160,
    defaultFlash: 49,
    defaultQty: 8,
    mode: 'EXACT_ITEM',
  },
  {
    id: 'banana',
    label: 'Banana',
    emoji: '🍌',
    defaultTitle: 'Ripe Yelakki Banana Bunch (1 kg)',
    defaultOriginal: 120,
    defaultFlash: 39,
    defaultQty: 10,
    mode: 'EXACT_ITEM',
  },
  {
    id: 'mixed-sabzi',
    label: 'Mixed Sabzi',
    emoji: '🥬',
    defaultTitle: 'Evening Fresh Sabzi Basket (2 kg)',
    defaultOriginal: 240,
    defaultFlash: 79,
    defaultQty: 6,
    mode: 'EXACT_ITEM',
  },
  {
    id: 'meal-box',
    label: 'Meal Box',
    emoji: '🍱',
    defaultTitle: "Chef's Evening Meal Box",
    defaultOriginal: 340,
    defaultFlash: 119,
    defaultQty: 5,
    mode: 'KITCHENS_PICK',
  },
];

const CONDITION_OPTIONS: VendorCondition[] = [
  'Fresh Lot',
  'Best Today',
  'Imperfect',
];

const PICKUP_WINDOWS = ['8–9 PM', '8:30–9:30 PM', '9–10 PM'];

const PRESET_IMAGES: Record<string, string> = {
  croissant:
    'https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=900&q=80',
  'sweet-box':
    'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=900&q=80',
  tomato:
    'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=900&q=80',
  banana:
    'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?auto=format&fit=crop&w=900&q=80',
  'mixed-sabzi':
    'https://images.unsplash.com/photo-1540420773420-3366772f4999?auto=format&fit=crop&w=900&q=80',
  'meal-box':
    'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80',
};

interface QuickPostViewProps {
  shopId: string;
  onGoLive: (newDrop: VendorDropItem) => void;
}

export function QuickPostView({ shopId, onGoLive }: QuickPostViewProps) {
  const [mode, setMode] = useState<DropMode>('KITCHENS_PICK');
  const [selectedPresetId, setSelectedPresetId] = useState<string>('croissant');
  const [title, setTitle] = useState<string>(PRESET_ITEMS[0].defaultTitle);
  const [originalPrice, setOriginalPrice] = useState<string>('299');
  const [flashPrice, setFlashPrice] = useState<string>('89');
  const [quantity, setQuantity] = useState<number>(4);
  const [condition, setCondition] = useState<VendorCondition>('Fresh Lot');
  const [pickupWindow, setPickupWindow] = useState<string>('8:30–9:30 PM');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [photoPreviewUrl, setPhotoPreviewUrl] = useState<string | null>(null);
  const [autoBrighten, setAutoBrighten] = useState<boolean>(true);
  const [isPublishing, setIsPublishing] = useState<boolean>(false);
  const [justPosted, setJustPosted] = useState<boolean>(false);

  const handleSelectPreset = (preset: (typeof PRESET_ITEMS)[number]) => {
    setSelectedPresetId(preset.id);
    setMode(preset.mode);
    setTitle(preset.defaultTitle);
    setOriginalPrice(String(preset.defaultOriginal));
    setFlashPrice(String(preset.defaultFlash));
    setQuantity(preset.defaultQty);
  };

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoFile(file);
    const url = URL.createObjectURL(file);
    setPhotoPreviewUrl(url);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isPublishing) return;
    setIsPublishing(true);

    const orig = Math.max(1, Number(originalPrice) || 299);
    const flash = Math.max(1, Number(flashPrice) || 89);

    const created = await publishVendorDeal({
      shopId,
      title: title.trim() || 'Fresh Flash Drop',
      mode,
      condition,
      originalPriceInr: orig,
      flashPriceInr: flash,
      quantity,
      pickupWindow,
      curatedImageUrl:
        PRESET_IMAGES[selectedPresetId] ?? PRESET_IMAGES.croissant,
      photoFile,
    });

    onGoLive({
      ...created,
      photoPreviewUrl: created.photoPreviewUrl ?? photoPreviewUrl ?? undefined,
    });

    setIsPublishing(false);
    setJustPosted(true);
    setTimeout(() => setJustPosted(false), 3000);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5 px-4 py-4 pb-10">
      {justPosted && (
        <div className="flex items-center gap-2 rounded-2xl bg-fresh-soft px-4 py-3 text-xs font-extrabold text-fresh">
          <CheckCircle2 className="h-5 w-5 shrink-0" />
          <span>Drop is LIVE! Buyers nearby can grab it now.</span>
        </div>
      )}

      {/* Mode Toggle: Kitchen's Pick vs Exact Item */}
      <section>
        <p className="mb-2 text-xs font-extrabold tracking-wider text-ink-muted uppercase">
          1. Drop Type
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setMode('KITCHENS_PICK')}
            className={`flex min-h-[56px] flex-col items-center justify-center rounded-2xl border-2 px-3 py-2.5 text-center transition ${
              mode === 'KITCHENS_PICK'
                ? 'border-appetite bg-appetite-soft text-appetite'
                : 'border-border-warm bg-surface text-ink'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-sm font-black">
              <Croissant className="h-4 w-4" />
              Kitchen&apos;s Pick
            </span>
            <span className="text-[11px] font-semibold opacity-80">
              Fixed Bundle (Cafe/Bakery)
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMode('EXACT_ITEM')}
            className={`flex min-h-[56px] flex-col items-center justify-center rounded-2xl border-2 px-3 py-2.5 text-center transition ${
              mode === 'EXACT_ITEM'
                ? 'border-appetite bg-appetite-soft text-appetite'
                : 'border-border-warm bg-surface text-ink'
            }`}
          >
            <span className="inline-flex items-center gap-1.5 text-sm font-black">
              <Utensils className="h-4 w-4" />
              Exact Item
            </span>
            <span className="text-[11px] font-semibold opacity-80">
              Produce / Dishes
            </span>
          </button>
        </div>
      </section>

      {/* Pre-set Visual Item Icons */}
      <section>
        <p className="mb-2 text-xs font-extrabold tracking-wider text-ink-muted uppercase">
          2. Quick Pick Item
        </p>
        <div className="grid grid-cols-3 gap-2">
          {PRESET_ITEMS.map((item) => {
            const active = selectedPresetId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelectPreset(item)}
                className={`flex min-h-[72px] flex-col items-center justify-center gap-1 rounded-2xl border-2 p-2 transition active:scale-[0.98] ${
                  active
                    ? 'border-appetite bg-appetite-soft text-ink'
                    : 'border-border-warm bg-surface text-ink'
                }`}
              >
                <span className="text-2xl" aria-hidden="true">
                  {item.emoji}
                </span>
                <span className="text-xs font-extrabold">{item.label}</span>
              </button>
            );
          })}
        </div>

        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          aria-label="Deal title"
          className="mt-2.5 w-full rounded-xl border border-border-warm bg-canvas px-3.5 py-3 text-sm font-bold text-ink focus:border-appetite focus:outline-none"
        />
      </section>

      {/* Live Photo Upload + Auto-Brighten Preview */}
      <section>
        <div className="mb-2 flex items-center justify-between">
          <p className="text-xs font-extrabold tracking-wider text-ink-muted uppercase">
            3. Live Batch Photo
          </p>
          <button
            type="button"
            onClick={() => setAutoBrighten((prev) => !prev)}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
              autoBrighten
                ? 'bg-gold-soft text-ink ring-1 ring-gold'
                : 'bg-canvas text-ink-muted'
            }`}
          >
            <Sparkles className="h-3 w-3 text-appetite" />
            Auto-Brighten {autoBrighten ? 'ON' : 'OFF'}
          </button>
        </div>

        <label className="flex min-h-[88px] cursor-pointer items-center gap-4 rounded-2xl border-2 border-dashed border-border-warm bg-canvas p-3.5 transition hover:border-appetite">
          {photoPreviewUrl ? (
            <img
              src={photoPreviewUrl}
              alt="Live batch preview"
              className={`h-16 w-20 shrink-0 rounded-xl object-cover transition ${
                autoBrighten ? 'brightness-110 contrast-105 saturate-110' : ''
              }`}
            />
          ) : (
            <div className="flex h-16 w-20 shrink-0 items-center justify-center rounded-xl bg-appetite-soft text-appetite">
              <Camera className="h-7 w-7" />
            </div>
          )}
          <div className="flex-1">
            <p className="text-sm font-extrabold text-ink">
              {photoPreviewUrl ? 'Tap to Retake Photo' : 'Take / Upload Live Photo'}
            </p>
            <p className="mt-0.5 text-xs text-ink-muted">
              Builds buyer trust on the checkout screen
            </p>
          </div>
          <input
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handlePhotoChange}
          />
        </label>
      </section>

      {/* Condition Tag 3-Button Toggle */}
      <section>
        <p className="mb-2 text-xs font-extrabold tracking-wider text-ink-muted uppercase">
          4. Condition Tag
        </p>
        <div className="grid grid-cols-3 gap-2">
          {CONDITION_OPTIONS.map((opt) => {
            const active = condition === opt;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setCondition(opt)}
                className={`min-h-[48px] rounded-xl border-2 px-2 py-2.5 text-xs font-extrabold transition ${
                  active
                    ? 'border-appetite bg-appetite text-white'
                    : 'border-border-warm bg-surface text-ink'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>
      </section>

      {/* Price Inputs & Quantity Stepper */}
      <section className="grid grid-cols-2 gap-3">
        <div>
          <label
            htmlFor="orig-price"
            className="mb-1.5 block text-xs font-extrabold text-ink-muted uppercase"
          >
            Original ₹
          </label>
          <input
            id="orig-price"
            type="number"
            inputMode="numeric"
            min={1}
            value={originalPrice}
            onChange={(e) => setOriginalPrice(e.target.value)}
            className="w-full rounded-xl border-2 border-border-warm bg-canvas px-3.5 py-3 text-lg font-black text-ink focus:border-appetite focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="flash-price"
            className="mb-1.5 block text-xs font-extrabold text-urgency uppercase"
          >
            Flash Price ₹
          </label>
          <input
            id="flash-price"
            type="number"
            inputMode="numeric"
            min={1}
            value={flashPrice}
            onChange={(e) => setFlashPrice(e.target.value)}
            className="w-full rounded-xl border-2 border-urgency/40 bg-urgency-soft/30 px-3.5 py-3 text-lg font-black text-urgency focus:border-urgency focus:outline-none"
          />
        </div>
      </section>

      {/* Quantity Stepper */}
      <section className="flex items-center justify-between rounded-2xl border border-border-warm bg-canvas px-4 py-3">
        <span className="text-sm font-extrabold text-ink">Boxes / Lots</span>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            aria-label="Decrease quantity"
            className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-border-warm bg-surface text-ink active:scale-95"
          >
            <Minus className="h-5 w-5" />
          </button>
          <span className="w-8 text-center text-xl font-black text-ink">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => q + 1)}
            aria-label="Increase quantity"
            className="flex h-12 w-12 items-center justify-center rounded-xl border-2 border-border-warm bg-surface text-ink active:scale-95"
          >
            <Plus className="h-5 w-5" />
          </button>
        </div>
      </section>

      {/* Pickup Window Preset Chips */}
      <section>
        <p className="mb-2 text-xs font-extrabold tracking-wider text-ink-muted uppercase">
          5. Pickup Window
        </p>
        <div className="grid grid-cols-3 gap-2">
          {PICKUP_WINDOWS.map((win) => {
            const active = pickupWindow === win;
            return (
              <button
                key={win}
                type="button"
                onClick={() => setPickupWindow(win)}
                className={`min-h-[48px] rounded-xl border-2 px-2 py-2.5 text-xs font-extrabold transition ${
                  active
                    ? 'border-ink bg-ink text-white'
                    : 'border-border-warm bg-surface text-ink'
                }`}
              >
                {win}
              </button>
            );
          })}
        </div>
      </section>

      {/* Big Orange/Red GO LIVE Button */}
      <button
        type="submit"
        disabled={isPublishing}
        className="min-h-[58px] w-full rounded-2xl bg-gradient-to-r from-urgency to-appetite py-4 text-base font-black tracking-wide text-white shadow-md transition active:scale-[0.99] disabled:opacity-75"
      >
        {isPublishing ? 'PUBLISHING LIVE...' : 'GO LIVE'}
      </button>
    </form>
  );
}
