// Vitest runs modules in Node where the `server-only` guard always throws.
// Tests target server-side database code directly, so the guard is a no-op here.
export {};
