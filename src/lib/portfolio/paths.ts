// The portfolio shown at "/" (the super admin's).
export const ROOT_USERNAME = process.env.NEXT_PUBLIC_ROOT_USERNAME || 'emerson2222'

export const USERNAME_PATTERN = /^[a-z0-9][a-z0-9_-]{2,29}$/

// Old single-user addresses, redirected to the root portfolio.
export const PUBLIC_SECTIONS = ['about', 'activities', 'blog', 'contact', 'gallery', 'portfolio', 'privacy', 'search', 'services', 'terms']

/** Turns an app-internal address such as "/about" into "/username/about". */
export function withUsername(username: string | undefined, href: string) {
  if (!username || !href.startsWith('/') || href.startsWith('//')) return href
  if (/^\/(auth|api|brand|_next)(\/|$)/.test(href)) return href
  const base = `/${username}`
  if (href === base || ['/', '?', '#'].some(next => href.startsWith(base + next))) return href
  return href === '/' ? base : /^\/[?#]/.test(href) ? base + href.slice(1) : base + href
}

export function withoutUsername(username: string | undefined, pathname: string) {
  if (!username) return pathname
  const base = `/${username}`
  return pathname === base ? '/' : pathname.startsWith(`${base}/`) ? pathname.slice(base.length) : pathname
}
