"use client";

/**
 * One text kept in the reader's own browser and nowhere else, for what is
 * theirs alone: where they live, their address, the letters they are waiting
 * on. Where the browser keeps nothing (private mode) it lasts for the page.
 */
import { useSyncExternalStore } from "react";

export interface DeviceStore {
  read: () => string | null;
  /** Null forgets it. */
  write: (text: string | null) => void;
  /** The text, which changes only when it does; undefined until the browser is read. */
  useText: () => string | null | undefined;
}

export function deviceStore(key: string): DeviceStore {
  const listeners = new Set<() => void>();
  let memory: string | null = null;
  const read = () => {
    try {
      return localStorage.getItem(key) ?? memory;
    } catch {
      return memory;
    }
  };
  const subscribe = (listener: () => void) => {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
      listeners.delete(listener);
      window.removeEventListener("storage", listener);
    };
  };
  return {
    read,
    write(text) {
      memory = text;
      try {
        if (text === null) localStorage.removeItem(key);
        else localStorage.setItem(key, text);
      } catch {
        // Kept in memory for this page instead.
      }
      listeners.forEach((l) => l());
    },
    useText: () => useSyncExternalStore(subscribe, read, () => undefined),
  };
}
