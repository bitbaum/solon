"use client";

import { useSyncExternalStore } from "react";

/** Chrome's offer to install, which it makes once, soon after the first page: kept for the menu. */
interface InstallOffer extends Event {
  prompt: () => Promise<unknown>;
}
let offer: InstallOffer | null = null;
const listeners = new Set<() => void>();
const tell = () => listeners.forEach((l) => l());

if (typeof window !== "undefined") {
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    offer = e as InstallOffer;
    tell();
  });
  window.addEventListener("appinstalled", () => {
    offer = null;
    tell();
  });
}

/** Opened from the home screen, without a browser around it. */
export const isInstalled = (): boolean =>
  window.matchMedia("(display-mode: standalone)").matches ||
  (navigator as { standalone?: boolean }).standalone === true;

const isApple = () => /iPhone|iPad|iPod/.test(navigator.userAgent);

/** What can be offered here: the browser's own dialog, how it is done on an iPhone, or nothing. */
export const useInstall = (): "press" | "by-hand" | null =>
  useSyncExternalStore(
    (l) => {
      listeners.add(l);
      return () => listeners.delete(l);
    },
    () => (isInstalled() ? null : offer ? "press" : isApple() ? "by-hand" : null),
    () => null,
  );

export async function install(): Promise<void> {
  await offer?.prompt();
  offer = null;
  tell();
}
