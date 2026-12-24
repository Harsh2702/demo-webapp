import type { Metadata } from 'next'

import { AuthForm } from '@/components/auth-form'
import { sanitizeNextPath } from '@/lib/navigation'

export const metadata: Metadata = {
  title: 'Sign in',
  description: 'Sign in to book a slot and manage your appointments.',
}

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const params = await searchParams

  return <AuthForm mode="login" nextPath={sanitizeNextPath(params.next)} />
}
