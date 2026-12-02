/**
 * The commit this build was made from, so anyone can confirm which release is
 * live (/api/health `build`, and <meta name="solon-build"> on every page). It
 * is a public commit hash and nothing else: next.config.js reads it at build.
 */
export const BUILD_SHA: string = process.env.SOLON_BUILD_SHA || "unknown";
