"use client";

import { deviceStore } from "@/lib/device-store";
import type { Wish } from "./wish";

/** What was said, on its way to the screen that asks for the rest. Stays in the browser. */
export const saidStore = deviceStore("solon.certificate-wish");
export function readSaid(text: string | null | undefined): Partial<Wish> {
  try {
    const said: unknown = JSON.parse(text ?? "{}");
    return said && typeof said === "object" ? (said as Partial<Wish>) : {};
  } catch {
    return {};
  }
}
