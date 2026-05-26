/**
 * Prepend Vite's base URL to a public-directory asset path.
 * Works in both dev and production builds (see VITE_BASE, e.g. `/helix4d/`).
 */
const base = import.meta.env.BASE_URL.replace(/\/+$/, '')

export function assetUrl(path: string): string {
  const p = path.startsWith('/') ? path : `/${path}`
  return `${base}${p}`
}
