import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import type { Profile } from '@/lib/types'

export async function getSession() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return { supabase, user: null, profile: null, isAdmin: false }
  }

  const { data } = await supabase
    .from('profiles')
    .select('id, email, role')
    .eq('id', user.id)
    .maybeSingle()

  const profile = (data as Profile | null) ?? null
  return { supabase, user, profile, isAdmin: profile?.role === 'admin' }
}

export async function requireUser(nextPath: string) {
  const { supabase, user, profile, isAdmin } = await getSession()
  if (!user) {
    redirect(`/login?next=${encodeURIComponent(nextPath)}`)
  }
  return { supabase, user, profile, isAdmin }
}
