import type { Metadata } from 'next'

import { AuthForm } from '@/components/auth-form'
import { sanitizeNextPath } from '@/lib/navigation'

export const metadata: Metadata = {
  title: 'Create account',
  description: 'Create your Tempo account to start booking appointments.',
}

export default async function SignupPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string | string[] }>
}) {
  const params = await searchParams

  return <AuthForm mode="signup" nextPath={sanitizeNextPath(params.next)} />
}
