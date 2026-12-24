const AUTH_PATHS = ['/login', '/signup']

/** Only allow same-origin relative paths as post-auth redirect targets. */
export function sanitizeNextPath(
  next: string | string[] | null | undefined,
  fallback = '/book',
): string {
  const value = Array.isArray(next) ? next[0] : next
  if (!value || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) {
    return fallback
  }
  if (AUTH_PATHS.some((path) => value === path || value.startsWith(`${path}?`))) {
    return fallback
  }
  return value
}
