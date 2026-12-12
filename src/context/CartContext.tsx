import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  calculateAdjustedPerPersonUsd,
  type DepartureMode,
} from './PreferencesContext';
import { PACKAGES } from '../data/siteData';
import type { TourPackage } from '../types';

export interface CartEntry {
  slug: string;
  travellers: number;
  departureMode: DepartureMode;
}

export interface HydratedCartItem {
  slug: string;
  travellers: number;
  departureMode: DepartureMode;
  adjustedPerPersonUsd: number;
  lineTotalUsd: number;
  pkg: TourPackage;
}

interface CartContextValue {
  items: HydratedCartItem[];
  isCartOpen: boolean;
  totalItems: number;
  totalTravellers: number;
  pricedTotalUsd: number;
  hasOnRequestItems: boolean;
  addToCart: (slug: string, travellers?: number, departureMode?: DepartureMode) => void;
  removeFromCart: (slug: string) => void;
  updateTravellers: (slug: string, nextCount: number) => void;
  updateDepartureMode: (slug: string, mode: DepartureMode) => void;
  clearCart: () => void;
  isInCart: (slug: string) => boolean;
  openCart: () => void;
  closeCart: () => void;
}

const STORAGE_KEY = 'galaxy_world_trip_cart_v1';

const CartContext = createContext<CartContextValue | null>(null);

function readInitialCart(): CartEntry[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (entry): entry is { slug: string; travellers: number; departureMode?: DepartureMode } =>
          Boolean(entry) &&
          typeof entry.slug === 'string' &&
          typeof entry.travellers === 'number' &&
          entry.travellers >= 1 &&
          PACKAGES.some((p) => p.slug === entry.slug)
      )
      .map((entry) => ({
        slug: entry.slug,
        travellers: Math.max(1, Math.min(30, entry.travellers)),
        departureMode: entry.departureMode === 'private' ? 'private' : 'shared',
      }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [entries, setEntries] = useState<CartEntry[]>(() => readInitialCart());
  const [isCartOpen, setIsCartOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Ignore storage quota restrictions
    }
  }, [entries]);

  const items = useMemo<HydratedCartItem[]>(() => {
    return entries
      .map((entry) => {
        const pkg = PACKAGES.find((p) => p.slug === entry.slug);
        if (!pkg) return null;
        const adjustedPerPersonUsd = calculateAdjustedPerPersonUsd(
          pkg.priceUsd,
          entry.travellers,
          entry.departureMode
        );
        const lineTotalUsd =
          adjustedPerPersonUsd > 0 ? adjustedPerPersonUsd * entry.travellers : 0;
        return {
          ...entry,
          adjustedPerPersonUsd,
          lineTotalUsd,
          pkg,
        };
      })
      .filter((item): item is HydratedCartItem => item !== null);
  }, [entries]);

  const addToCart = (
    slug: string,
    travellers = 2,
    departureMode: DepartureMode = 'shared'
  ) => {
    if (!PACKAGES.some((p) => p.slug === slug)) return;
    setEntries((prev) => {
      const existing = prev.find((item) => item.slug === slug);
      if (existing) {
        return prev.map((item) =>
          item.slug === slug
            ? {
                ...item,
                travellers: Math.max(1, Math.min(30, travellers)),
                departureMode,
              }
            : item
        );
      }
      return [
        ...prev,
        {
          slug,
          travellers: Math.max(1, Math.min(30, travellers)),
          departureMode,
        },
      ];
    });
  };

  const removeFromCart = (slug: string) => {
    setEntries((prev) => prev.filter((item) => item.slug !== slug));
  };

  const updateTravellers = (slug: string, nextCount: number) => {
    const clamped = Math.max(1, Math.min(30, nextCount));
    setEntries((prev) =>
      prev.map((item) => (item.slug === slug ? { ...item, travellers: clamped } : item))
    );
  };

  const updateDepartureMode = (slug: string, departureMode: DepartureMode) => {
    setEntries((prev) =>
      prev.map((item) =>
        item.slug === slug ? { ...item, departureMode } : item
      )
    );
  };

  const clearCart = () => {
    setEntries([]);
  };

  const isInCart = (slug: string) => entries.some((item) => item.slug === slug);

  const totalItems = items.length;
  const totalTravellers = items.reduce((acc, item) => acc + item.travellers, 0);
  const pricedTotalUsd = items.reduce((acc, item) => acc + item.lineTotalUsd, 0);
  const hasOnRequestItems = items.some((item) => item.pkg.priceUsd === 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isCartOpen,
        totalItems,
        totalTravellers,
        pricedTotalUsd,
        hasOnRequestItems,
        addToCart,
        removeFromCart,
        updateTravellers,
        updateDepartureMode,
        clearCart,
        isInCart,
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
