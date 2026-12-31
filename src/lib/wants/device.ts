import { deviceStore } from "@/lib/device-store";

/** A random word of this device's, and what it said, so a press can be taken back. */
export const wantsStore = deviceStore("solon.wants");
export interface Kept {
  device: string;
  said: string[];
}
export function kept(text: string | null | undefined): Kept | null {
  try {
    const k = JSON.parse(text ?? "null") as Kept | null;
    return k && typeof k.device === "string" && Array.isArray(k.said) ? k : null;
  } catch {
    return null;
  }
}
