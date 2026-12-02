/**
 * What the header's session corner may claim. The pages are static, so the
 * session reaches the browser after the page does; a slow-to-hydrate page used
 * to say "Sign in" for a signed-in reader until it arrived, while a quick one
 * (or a dynamic one such as /places) already said who they were. Until the
 * answer is in, the corner claims nothing: every page then shows the same
 * thing at the same moment.
 */
export type SessionCorner = "pending" | "account" | "sign-in";

export function sessionCorner(state: {
  isPending: boolean;
  data?: { user?: unknown } | null;
}): SessionCorner {
  if (state.data?.user) return "account";
  return state.isPending ? "pending" : "sign-in";
}
