/**
 * The pages opened one after the other since Solon was started, so that Back is
 * offered only where there is something of Solon's to go back to: an installed
 * app has no browser button, and a reader who came from elsewhere is not sent
 * out again.
 */
export const TRAIL_MAX = 50;

/** The trail after arriving at `path`: one shorter when that is the page before, one longer when it is new. */
export function walked(trail: readonly string[], path: string): string[] {
  if (trail.at(-1) === path) return [...trail];
  if (trail.at(-2) === path) return trail.slice(0, -1);
  return [...trail, path].slice(-TRAIL_MAX);
}

/** The page above, for a reader who opened this one first: a dealing's city, a law's list. */
export function above(path: string): string {
  const [first, second, third] = path.split("/").filter(Boolean);
  if (first === "government" && third) return `/government/${second}`;
  return second ? `/${first}` : "/";
}
