import React, { useEffect, useRef, useState } from 'react';
import { ChefHat, Heart, ShoppingBasket, Search, Check } from 'lucide-react';
import {
  DEFAULT_DURESS_SEQUENCE,
  DEFAULT_SEARCH_SECRET,
  DEFAULT_TAP_SEQUENCE,
  sha256Hex,
} from '@/state/appState';
import type { DisguiseSkin, DisguiseUnlockContext } from './types';

type DishCategory = 'stews' | 'salads' | 'bread';

interface Dish {
  id: string;
  name: string;
  amharic: string;
  category: DishCategory;
  emoji: string;
  prepTime: string;
  ingredients: string[];
}

const ETHIOPIAN_DISHES: Dish[] = [
  {
    id: 'doro-wat',
    name: 'Doro Wat',
    amharic: 'ዶሮ ወጥ',
    category: 'stews',
    emoji: '🍲',
    prepTime: '60 min',
    ingredients: ['Red onions', 'Berbere', 'Niter kibbeh', 'Eggs'],
  },
  {
    id: 'shiro-wat',
    name: 'Shiro Wat',
    amharic: 'ሽሮ ወጥ',
    category: 'stews',
    emoji: '🥣',
    prepTime: '25 min',
    ingredients: ['Chickpea flour', 'Garlic', 'Tomatoes', 'Oil'],
  },
  {
    id: 'misir-wat',
    name: 'Misir Wat',
    amharic: 'ምስር ወጥ',
    category: 'stews',
    emoji: '🍛',
    prepTime: '35 min',
    ingredients: ['Red lentils', 'Berbere', 'Onions', 'Ginger'],
  },
  {
    id: 'gomen',
    name: 'Gomen Greens',
    amharic: 'ጎመን',
    category: 'salads',
    emoji: '🥬',
    prepTime: '20 min',
    ingredients: ['Collard greens', 'Garlic', 'Ginger', 'Green chili'],
  },
  {
    id: 'timatim-fitfit',
    name: 'Timatim Fitfit',
    amharic: 'ቲማቲም ፍትፍት',
    category: 'salads',
    emoji: '🥗',
    prepTime: '10 min',
    ingredients: ['Tomatoes', 'Injera pieces', 'Onion', 'Lemon'],
  },
  {
    id: 'azifa',
    name: 'Azifa Lentil Salad',
    amharic: 'አዚፋ',
    category: 'salads',
    emoji: '🫛',
    prepTime: '25 min',
    ingredients: ['Green lentils', 'Mustard', 'Lemon juice', 'Shallots'],
  },
  {
    id: 'injera',
    name: 'Teff Injera',
    amharic: 'እንጀራ',
    category: 'bread',
    emoji: '🫓',
    prepTime: '15 min',
    ingredients: ['Teff flour', 'Water', 'Starter ersho'],
  },
  {
    id: 'difo-dabo',
    name: 'Difo Dabo Bread',
    amharic: 'ድፎ ዳቦ',
    category: 'bread',
    emoji: '🍞',
    prepTime: '50 min',
    ingredients: ['Wheat flour', 'Coriander', 'Yeast', 'Honey'],
  },
];

const CATEGORIES: Array<{ id: DishCategory; label: string; icon: string }> = [
  { id: 'stews', label: 'Stews', icon: '🍲' },
  { id: 'salads', label: 'Salads', icon: '🥗' },
  { id: 'bread', label: 'Bread', icon: '🍞' },
];

function MamasKitchenView({
  ctx,
  duressMode = false,
}: {
  ctx: DisguiseUnlockContext;
  duressMode?: boolean;
}) {
  const [tab, setTab] = useState<'menu' | 'favorites' | 'shopping'>('menu');
  const [activeCategory, setActiveCategory] = useState<DishCategory | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState<string[]>(['shiro-wat', 'injera']);
  const [shoppingList, setShoppingList] = useState<string[]>([
    'Teff flour 5kg',
    'Red onions 2kg',
    'Chickpea shiro 1kg',
    'Tomatoes',
  ]);
  const [newItem, setNewItem] = useState('');

  // Secret category tap buffer (resets after 20 seconds idle)
  const tapHistoryRef = useRef<DishCategory[]>([]);
  const resetTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  const handleCategoryTap = async (cat: DishCategory) => {
    setActiveCategory((prev) => (prev === cat ? 'all' : cat));
    if (duressMode) return;

    if (resetTimerRef.current) window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(() => {
      tapHistoryRef.current = [];
    }, 20_000);

    const nextHistory = [...tapHistoryRef.current, cat].slice(-6);
    tapHistoryRef.current = nextHistory;

    const targetHash =
      ctx.unlockHash || (await sha256Hex(DEFAULT_TAP_SEQUENCE.join(',')));
    const duressTarget =
      ctx.duressHash || (await sha256Hex(DEFAULT_DURESS_SEQUENCE.join(',')));

    // Check trailing slices of length 3..6 against stored SHA-256 hash
    for (let len = 3; len <= Math.min(6, nextHistory.length); len++) {
      const candidate = nextHistory.slice(-len).join(',');
      const candHash = await sha256Hex(candidate);
      if (candHash === targetHash) {
        tapHistoryRef.current = [];
        ctx.onUnlock();
        return;
      }
      if (candHash === duressTarget) {
        tapHistoryRef.current = [];
        ctx.onDuress();
        return;
      }
    }
  };

  const handleSearchChange = (val: string) => {
    setSearchQuery(val);
    if (!duressMode && val.trim().toLowerCase() === DEFAULT_SEARCH_SECRET) {
      setSearchQuery('');
      ctx.onUnlock();
    }
  };

  const filteredDishes = ETHIOPIAN_DISHES.filter((d) => {
    if (tab === 'favorites' && !favorites.includes(d.id)) return false;
    if (activeCategory !== 'all' && d.category !== activeCategory) return false;
    if (
      searchQuery.trim() &&
      !d.name.toLowerCase().includes(searchQuery.trim().toLowerCase()) &&
      !d.amharic.includes(searchQuery.trim())
    ) {
      return false;
    }
    return true;
  });

  const toggleFav = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-md flex-col bg-kitchen-bg text-kitchen-text">
      <header className="border-b border-kitchen-border bg-white px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ChefHat className="h-6 w-6 text-kitchen-muted" aria-hidden="true" />
            <div>
              <h1 className="text-base font-bold">Mama&apos;s Kitchen</h1>
              <p className="text-[11px] text-kitchen-muted">የእማማ ወጥ ቤት</p>
            </div>
          </div>
          <span className="rounded-full bg-kitchen-bg px-2.5 py-1 text-[11px] font-medium text-kitchen-muted">
            Home Recipes
          </span>
        </div>

        {/* Demo Mode Only Hint Banner */}
        {ctx.demoMode && !duressMode && (
          <div
            data-testid="demo-kitchen-hint"
            className="mt-2.5 rounded-xl border border-amber-300 bg-amber-50 p-2 text-[11px] text-amber-950"
          >
            <strong>DEMO HINT:</strong> Tap categories in order{' '}
            <strong>Stews → Bread → Salads → Stews</strong> (or search <code>enat</code>) to unlock Tesfa.
          </div>
        )}
      </header>

      {/* Tabs */}
      <nav aria-label="Kitchen sections" className="grid grid-cols-3 border-b border-kitchen-border bg-white text-xs font-semibold">
        <button
          type="button"
          onClick={() => setTab('menu')}
          className={`touch-target py-2 ${
            tab === 'menu' ? 'border-b-2 border-kitchen-text text-kitchen-text' : 'text-kitchen-muted'
          }`}
        >
          Dishes (8)
        </button>
        <button
          type="button"
          onClick={() => setTab('favorites')}
          className={`touch-target flex items-center justify-center gap-1 py-2 ${
            tab === 'favorites' ? 'border-b-2 border-kitchen-text text-kitchen-text' : 'text-kitchen-muted'
          }`}
        >
          <Heart className="h-3.5 w-3.5" aria-hidden="true" /> Favorites
        </button>
        <button
          type="button"
          onClick={() => setTab('shopping')}
          className={`touch-target flex items-center justify-center gap-1 py-2 ${
            tab === 'shopping' ? 'border-b-2 border-kitchen-text text-kitchen-text' : 'text-kitchen-muted'
          }`}
        >
          <ShoppingBasket className="h-3.5 w-3.5" aria-hidden="true" /> List
        </button>
      </nav>

      <main className="flex-1 p-4 space-y-3">
        {tab !== 'shopping' ? (
          <>
            {/* Search box */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-4 h-4 w-4 text-kitchen-muted" aria-hidden="true" />
              <input
                type="search"
                aria-label="Search dishes"
                data-testid="kitchen-search"
                value={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                placeholder="Search recipes..."
                className="touch-target w-full rounded-xl border border-kitchen-border bg-white pl-9 pr-3 text-sm focus:outline-none"
              />
            </div>

            {/* Category filter buttons */}
            <div className="grid grid-cols-3 gap-2">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  data-testid={`kitchen-cat-${cat.id}`}
                  onClick={() => void handleCategoryTap(cat.id)}
                  className={`touch-target flex items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold ${
                    activeCategory === cat.id
                      ? 'border-kitchen-text bg-white shadow-sm'
                      : 'border-kitchen-border bg-white/70 text-kitchen-muted'
                  }`}
                >
                  <span aria-hidden="true">{cat.icon}</span>
                  <span>{cat.label}</span>
                </button>
              ))}
            </div>

            {/* 8 Ethiopian dishes */}
            <ul className="space-y-2.5">
              {filteredDishes.map((dish) => {
                const isFav = favorites.includes(dish.id);
                return (
                  <li
                    key={dish.id}
                    className="flex items-start justify-between rounded-2xl border border-kitchen-border bg-white p-3.5 shadow-sm"
                  >
                    <div className="flex items-start gap-3">
                      <span className="text-3xl" aria-hidden="true">
                        {dish.emoji}
                      </span>
                      <div>
                        <h2 className="text-sm font-bold">{dish.name}</h2>
                        <p className="text-xs text-kitchen-muted">
                          {dish.amharic} · {dish.prepTime}
                        </p>
                        <p className="mt-1 text-[11px] text-kitchen-muted">
                          {dish.ingredients.join(', ')}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label={`Save ${dish.name}`}
                      onClick={() => toggleFav(dish.id)}
                      className="touch-target flex items-center justify-center rounded-xl px-2"
                    >
                      <Heart
                        className={`h-5 w-5 ${
                          isFav ? 'fill-red-600 text-red-600' : 'text-kitchen-muted'
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  </li>
                );
              })}
            </ul>
          </>
        ) : (
          <div className="rounded-2xl border border-kitchen-border bg-white p-4 space-y-3">
            <h2 className="text-sm font-bold">Kitchen Shopping List</h2>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newItem.trim()) return;
                setShoppingList((prev) => [newItem.trim(), ...prev]);
                setNewItem('');
              }}
              className="flex gap-2"
            >
              <input
                type="text"
                placeholder="Add item..."
                value={newItem}
                onChange={(e) => setNewItem(e.target.value)}
                className="touch-target flex-1 rounded-xl border border-kitchen-border px-3 text-sm"
              />
              <button
                type="submit"
                className="touch-target rounded-xl bg-kitchen-text px-4 text-xs font-bold text-white"
              >
                Add
              </button>
            </form>
            <ul className="divide-y divide-kitchen-border text-sm">
              {shoppingList.map((item, i) => (
                <li key={i} className="flex items-center gap-2 py-2.5">
                  <Check className="h-4 w-4 text-kitchen-muted" aria-hidden="true" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </main>
    </div>
  );
}

export const MamasKitchenDisguise: DisguiseSkin = {
  id: 'mamas-kitchen',
  displayName: "Mama's Kitchen",
  render: (ctx) => <MamasKitchenView ctx={ctx} />,
  checkUnlock: async (candidate, expectedHash) =>
    (await sha256Hex(candidate)) === expectedHash,
};

export function DuressKitchenDecoy({ ctx }: { ctx: DisguiseUnlockContext }) {
  return <MamasKitchenView ctx={ctx} duressMode />;
}
