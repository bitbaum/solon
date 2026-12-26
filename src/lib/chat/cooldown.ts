/**
 * Which free models have said they are spent, kept once for the whole server:
 * what one reader's question found out, the next one does not wait to find out
 * again. A reader's own key is never held back, and says nothing about ours.
 */
import { createLinkCooldown, isOwnKeyLink, linkId, type Link } from "@bitbaum/ai-kit";

const cooldown = createLinkCooldown();

export const spent = cooldown.record;

/** The models worth asking now; none when every one has said it is spent. */
export function awake(chain: readonly Link[]): Link[] {
  const resting = new Set(cooldown.cooling().map((c) => c.link));
  return chain.filter((link) => isOwnKeyLink(link) || !resting.has(linkId(link)));
}

/** The first of these models to be back, and when. */
export function firstBack(chain: readonly Link[]): { link: Link; until: number } | null {
  const until = new Map(cooldown.cooling().map((c) => [c.link, c.until]));
  return (
    chain
      .flatMap((link) => {
        const at = isOwnKeyLink(link) ? undefined : until.get(linkId(link));
        return at === undefined ? [] : [{ link, until: at }];
      })
      .sort((a, b) => a.until - b.until)[0] ?? null
  );
}

/** For a call that walks the chain itself: the spent models left out, and new ones noted. */
export const skippingSpent = (chain: Link[]) => {
  const now = awake(chain);
  return { chain: now.length ? now : chain, onLinkFailure: spent };
};
