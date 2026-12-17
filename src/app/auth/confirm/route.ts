import { NextResponse, type NextRequest } from 'next/server'
import type { EmailOtpType } from '@supabase/supabase-js'
import { createClient } from '@/lib/supabase/server'

const TYPES: EmailOtpType[] = ['email', 'signup', 'recovery', 'email_change', 'invite', 'magiclink']

/** Where the links in our emails land. Always redirects to a page on this site. */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl
  const token_hash = searchParams.get('token_hash')
  const type = searchParams.get('type') as EmailOtpType | null

  if (token_hash && type && TYPES.includes(type)) {
    const supabase = await createClient()
    const { error } = await supabase.auth.verifyOtp({ type, token_hash })
    if (!error) {
      return NextResponse.redirect(new URL(type === 'recovery' ? '/auth/reset-password' : '/auth/pending', origin))
    }
  }
  return NextResponse.redirect(new URL('/auth/login?error=link', origin))
}
