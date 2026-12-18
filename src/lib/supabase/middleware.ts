import { createServerClient, type CookieOptions } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { PUBLIC_SECTIONS, ROOT_USERNAME } from '@/lib/portfolio/paths'

export async function updateSession(request: NextRequest) {
  const { pathname } = request.nextUrl
  const [first = '', second = ''] = pathname.split('/').filter(Boolean)

  const go = (path: string, status = 307) => {
    const url = request.nextUrl.clone()
    const [pathPart, query = ''] = path.split('?')
    url.pathname = pathPart
    url.search = query ? `?${query}` : ''
    return NextResponse.redirect(url, status)
  }

  // permanent redirect, so search engines index one address for the root portfolio
  if (!first) return go(`/${ROOT_USERNAME}`, 308)
  if (PUBLIC_SECTIONS.includes(first)) return go(`/${ROOT_USERNAME}${pathname}`, 308)

  // email links and password reset must work whether or not someone is signed in
  if (pathname === '/auth/confirm' || pathname === '/auth/reset-password') return NextResponse.next()

  const isDashboard = first === 'dashboard' || second === 'dashboard'
  const isAuthPage = first === 'auth'
  // public pages need no session, which keeps them fast
  if (!isDashboard && !isAuthPage) return NextResponse.next()

  let response = NextResponse.next({ request })
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet: { name: string; value: string; options: CookieOptions }[]) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          response = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
        },
      },
    }
  )

  // a redirect must carry over any refreshed session cookies
  const redirectTo = (path: string) => {
    const redirect = go(path)
    response.cookies.getAll().forEach(cookie => redirect.cookies.set(cookie))
    return redirect
  }

  const { data: { user } } = await supabase.auth.getUser()
  if (!user) {
    if (!isDashboard) return response
    // remember where they were going, so login can bring them back
    return redirectTo(`/auth/login?next=${encodeURIComponent(pathname + request.nextUrl.search)}`)
  }

  const { data: profile } = await supabase.from('profiles').select('username, status').eq('id', user.id).single()
  if (!profile || profile.status !== 'approved') {
    return pathname === '/auth/pending' ? response : redirectTo('/auth/pending')
  }

  const home = `/${profile.username}/dashboard`
  if (isAuthPage) return redirectTo(home)

  // the address never decides whose dashboard you get: the signed-in account does
  const rest = pathname.slice(pathname.indexOf('/dashboard') + '/dashboard'.length)
  if (first !== profile.username) return redirectTo(home + rest)
  return response
}
