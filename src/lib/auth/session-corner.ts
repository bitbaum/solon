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
  /** The session request's error: anything but a 401 means "unknown", not "signed out". */
  error?: { status?: number } | null;
  /** The request has failed for long enough that the reader must be offered a way in. */
  givenUp?: boolean;
}): SessionCorner {
  if (state.data?.user) return "account";
  if (state.isPending) return "pending";
  // A busy server answering 503/5xx or a dropped request is not "nobody is signed in":
  // claiming "Sign in" there flashed the signed-out header over a signed-in reader.
  if (state.error && state.error.status !== 401 && !state.givenUp) return "pending";
  return "sign-in";
}
