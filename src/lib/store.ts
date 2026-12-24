"use client";

import { useSyncExternalStore } from "react";
import type { DemoUser } from "@/components/AuthModal";

/**
 * Tiny client store shared by every page: the signed-in demo user and the
 * lots the visitor has reserved. Persisted to localStorage so a reservation
 * made on a product page still shows on the home page (and after a reload).
 */

const HOLD_MS = 48 * 60 * 60 * 1000;

function persisted<T>(key: string, fallback: T, revive?: (value: T) => T) {
  let loaded = false;
  let value = fallback;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  const parse = (raw: string | null): T => {
    if (!raw) return fallback;
    try {
      const parsed = JSON.parse(raw) as T;
      return revive ? revive(parsed) : parsed;
    } catch {
      return fallback;
    }
  };

  const get = () => {
    if (!loaded) {
      loaded = true;
      try {
        value = parse(localStorage.getItem(key));
      } catch {
        // storage unavailable — keep the in-memory value
      }
    }
    return value;
  };

  const set = (next: T) => {
    value = next;
    loaded = true;
    try {
      if (next === fallback) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(next));
    } catch {
      // storage unavailable — keep the in-memory value
    }
    emit();
  };

  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== key) return;
      value = parse(e.newValue);
      emit();
    };
    window.addEventListener("storage", onStorage);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", onStorage);
    };
  };

  return { get, set, subscribe, server: () => fallback };
}

/* ── Reserved lots (48-hour holds) ─────────────────────────────────── */

interface Hold {
  id: string;
  at: number;
}

const NO_HOLDS: Hold[] = [];
const holds = persisted<Hold[]>("ston_reserved", NO_HOLDS, (list) =>
  Array.isArray(list)
    ? list.filter((h) => h && typeof h.id === "string" && Date.now() - h.at < HOLD_MS)
    : NO_HOLDS
);

let idsFor: Hold[] | null = null;
let ids: string[] = [];
const NO_IDS: string[] = [];

function reservedIdsSnapshot() {
  const list = holds.get();
  if (list !== idsFor) {
    idsFor = list;
    ids = list.map((h) => h.id);
  }
  return ids;
}

const subscribeHolds = (listener: () => void) => {
  const unsubscribe = holds.subscribe(listener);
  const onVisible = () => {
    if (document.visibilityState === "visible") pruneHolds();
  };
  document.addEventListener("visibilitychange", onVisible);
  return () => {
    unsubscribe();
    document.removeEventListener("visibilitychange", onVisible);
  };
};

/** Ids of the lots currently held for this visitor. */
export function useReservedIds(): string[] {
  return useSyncExternalStore(subscribeHolds, reservedIdsSnapshot, () => NO_IDS);
}

const live = (list: Hold[]) => list.filter((h) => Date.now() - h.at < HOLD_MS);

/** Drop holds older than 48 hours (e.g. a tab left open for days). */
export function pruneHolds() {
  const list = holds.get();
  const kept = live(list);
  if (kept.length !== list.length) holds.set(kept.length ? kept : NO_HOLDS);
}

export function reserveLot(id: string) {
  const list = live(holds.get());
  if (list.some((h) => h.id === id)) return;
  holds.set([...list, { id, at: Date.now() }]);
}

/* ── Demo user ─────────────────────────────────────────────────────── */

const user = persisted<DemoUser | null>("ston_user", null);

export function useUser(): DemoUser | null {
  return useSyncExternalStore(user.subscribe, user.get, user.server);
}

export function signIn(next: DemoUser) {
  user.set(next);
}

export function signOut() {
  user.set(null);
}
