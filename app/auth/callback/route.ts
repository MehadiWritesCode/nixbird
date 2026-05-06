// import { createClient } from '@/lib/supabase/server'
// import { NextRequest, NextResponse } from 'next/server'

// export async function GET(request: NextRequest) {
//   const { searchParams, origin } = new URL(request.url)
//   const code = searchParams.get('code')
//   const token_hash = searchParams.get('token_hash')
//   const type = searchParams.get('type') as 'magiclink' | 'email' | null
//   const next = searchParams.get('next') ?? null

//   const supabase = await createClient()

//   // Google OAuth
//   if (code) {
//     const { error } = await supabase.auth.exchangeCodeForSession(code)
//     if (error) return NextResponse.redirect(`${origin}/login?error=oauth`)
//   }

//   // Magic Link
//   if (token_hash && type) {
//     const { error } = await supabase.auth.verifyOtp({ token_hash, type })
//     if (error) return NextResponse.redirect(`${origin}/login?error=otp`)
//   }

//   // next param
//   if (next) {
//     return NextResponse.redirect(`${origin}${next}`)
//   }

//   //  home  — proxy session verify
//   return NextResponse.redirect(`${origin}/`)
// }


import { createClient } from '@/lib/supabase/server'
import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)

  const code = searchParams.get('code')
  const token_hash = searchParams.get('token_hash')
  const type = searchParams.get('type') as 'magiclink' | 'email' | null
  const next = searchParams.get('next') || '/account'

  const supabase = await createClient()

  // Google OAuth
  if (code) {
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (error) {
      return NextResponse.redirect(`${origin}/login?error=oauth`)
    }
  }

  // Magic link
  if (token_hash && type) {
    const { error } = await supabase.auth.verifyOtp({
      token_hash,
      type,
    })

    if (error) {
      return NextResponse.redirect(`${origin}/login?error=otp`)
    }
  }

  //  important: force redirect (cookie settle)
  return NextResponse.redirect(`${origin}${next}?auth=success`)
}
