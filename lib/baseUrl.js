/**
 * Resolves the app's public origin.
 *
 * In the browser the current origin is always the right answer, which keeps
 * preview deployments and custom domains working without a rebuild. On the
 * server we prefer the explicitly configured URL and fall back to the
 * deployment URL Vercel injects.
 */
export function getBaseUrl() {
  if (typeof window !== "undefined") {
    return window.location.origin;
  }

  const configured = process.env.NEXT_PUBLIC_BASE_URL;
  if (configured) {
    return configured.replace(/\/+$/, "");
  }

  if (process.env.VERCEL_URL) {
    return `https://${process.env.VERCEL_URL}`;
  }

  return "http://localhost:3000";
}
