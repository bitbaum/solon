"use client";

import type { ReactNode } from "react";
import WishAnswer, { useWish, type FirstWay } from "./wish-answer";
import WishBox from "./wish-box";

/** The box, and under it the answer to the wish the address carries. */
export default function WishPage({
  place,
  asked,
  ways,
  risky = false,
  children,
}: {
  place?: { path: string; name: string };
  /** From a link that still carries the words as `?q=`. */
  asked?: string;
  ways: Record<string, FirstWay>;
  /** Where speaking up in public can cost a person dearly. */
  risky?: boolean;
  children?: ReactNode;
}) {
  const wish = useWish() || asked || "";
  return (
    <div className="space-y-10">
      <WishBox key={wish} place={place} wish={wish} />
      {place && wish && (
        <WishAnswer key={wish} place={place} wish={wish} ways={ways} risky={risky}>
          {children}
        </WishAnswer>
      )}
      {place && !wish && children}
    </div>
  );
}
