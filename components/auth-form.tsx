'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowRight, Check, Mail } from 'lucide-react'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { createClient } from '@/lib/supabase/client'

type AuthMode = 'login' | 'signup'

// Credential/existence signals are genericized so the form never confirms
// whether an email is registered. Errors the user can act on (unconfirmed
// email, weak password, rate limits) are passed through, and anything
// unexpected is reported as unexpected.
function loginErrorMessage(error: unknown): string {
  const { code, status } = (error ?? {}) as { code?: string; status?: number }

  if (code === 'email_not_confirmed') {
    return 'Please confirm your email address — check your inbox for the link.'
  }
  if (code === 'over_request_rate_limit' || status === 429) {
    return 'Too many attempts. Please wait a moment and try again.'
  }
  if (code === 'invalid_credentials') {
    return 'Invalid email or password.'
  }
  return 'Something went wrong. Please try again.'
}

function signUpErrorMessage(error: unknown): string {
  const { code, status, message } = (error ?? {}) as {
    code?: string
    status?: number
    message?: string
  }

  if (code === 'weak_password') {
    return message && message.length < 140
      ? message
      : 'Choose a stronger password — at least 6 characters.'
  }
  if (code === 'email_address_invalid') {
    return 'That email address does not look valid.'
  }
  if (code === 'over_email_send_rate_limit' || code === 'over_request_rate_limit' || status === 429) {
    return 'Too many sign-up attempts. Please wait a moment and try again.'
  }
  if (code === 'email_address_not_authorized') {
    return 'This address cannot receive sign-up emails right now. Try another email address.'
  }
  if (code === 'user_already_exists' || code === 'email_exists') {
    return 'We could not create that account. If you already have one, sign in instead.'
  }
  return 'Something went wrong. Please try again.'
}

const PREVIEW_STEPS = [
  { time: '09:00', label: 'Morning opening' },
  { time: '11:00', label: 'Late morning' },
  { time: '14:00', label: 'Afternoon' },
  { time: '16:00', label: 'End of day' },
]

export function AuthForm({ mode, nextPath }: { mode: AuthMode; nextPath: string }) {
  const supabase = createClient()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(false)

  const isSignUp = mode === 'signup'
  const switchHref = `${isSignUp ? '/login' : '/signup'}?next=${encodeURIComponent(nextPath)}`

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      if (isSignUp) {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo:
              process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL ??
              `${window.location.origin}/auth/callback`,
          },
        })

        if (signUpError) {
          setError(signUpErrorMessage(signUpError))
          return
        }

        if (data.session) {
          // Full navigation so server components and cookies are in sync.
          window.location.assign(nextPath)
          return
        }

        // Email confirmation is required. Supabase intentionally returns an
        // obfuscated user for existing addresses, so show the same notice.
        setNotice(email)
        setPassword('')
        return
      }

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (signInError) {
        setError(loginErrorMessage(signInError))
        return
      }

      window.location.assign(nextPath)
    } catch {
      setError('Something went wrong. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pt-10 pb-28 sm:px-6 sm:pt-14 md:pb-16">
      <div className="grid gap-6 lg:grid-cols-[1fr_0.9fr] lg:items-stretch lg:gap-8">
        <section className="rounded-2xl border border-border bg-card p-6 shadow-sm sm:p-8">
          <p className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
            {isSignUp ? 'New account' : 'Welcome back'}
          </p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight text-balance">
            {isSignUp ? 'Create your account' : 'Sign in to Bookify'}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-pretty text-muted-foreground">
            {isSignUp
              ? 'Use your email to start booking appointments.'
              : 'Pick up where you left off and manage your bookings.'}
          </p>

          {notice ? (
            <div className="mt-8 rounded-xl border border-border bg-muted/50 p-5">
              <span className="grid size-10 place-items-center rounded-full bg-primary text-primary-foreground">
                <Mail className="size-5" aria-hidden />
              </span>
              <h2 className="mt-4 text-lg font-semibold tracking-tight">Check your inbox</h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">
                We sent a confirmation link to{' '}
                <span className="font-medium text-foreground">{notice}</span>. Open it to
                activate your account, then sign in. If you already have an account, sign
                in instead.
              </p>
              <div className="mt-5 flex flex-wrap gap-3">
                <Link
                  href={`/login?next=${encodeURIComponent(nextPath)}`}
                  className="inline-flex h-10 items-center rounded-xl bg-primary px-4 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  Go to sign in
                </Link>
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  className="h-10 rounded-xl px-4"
                  onClick={() => setNotice(null)}
                >
                  Use a different email
                </Button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-8 flex flex-col gap-5" noValidate={false}>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  inputMode="email"
                  placeholder="you@example.com"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  aria-invalid={error ? true : undefined}
                />
              </div>

              <div className="grid gap-2">
                <div className="flex items-center justify-between gap-3">
                  <Label htmlFor="password">Password</Label>
                  {isSignUp && (
                    <span className="text-xs text-muted-foreground">At least 6 characters</span>
                  )}
                </div>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={isSignUp ? 'new-password' : 'current-password'}
                  minLength={6}
                  required
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  aria-invalid={error ? true : undefined}
                  aria-describedby={error ? 'auth-error' : undefined}
                />
              </div>

              {error && (
                <p
                  id="auth-error"
                  role="alert"
                  className="rounded-lg border border-destructive/25 bg-destructive/10 px-3 py-2.5 text-sm text-destructive"
                >
                  {error}
                </p>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className="h-11 w-full rounded-xl px-5 text-[0.95rem]"
              >
                {isLoading
                  ? isSignUp
                    ? 'Creating account…'
                    : 'Signing in…'
                  : isSignUp
                    ? 'Create account'
                    : 'Sign in'}
                {!isLoading && <ArrowRight className="size-4" aria-hidden />}
              </Button>

              <p className="text-center text-sm text-muted-foreground">
                {isSignUp ? 'Already have an account?' : 'New to Bookify?'}{' '}
                <Link
                  href={switchHref}
                  className="font-medium text-primary underline-offset-4 hover:underline"
                >
                  {isSignUp ? 'Sign in' : 'Create an account'}
                </Link>
              </p>
            </form>
          )}
        </section>

        <aside className="hidden flex-col justify-between gap-8 overflow-hidden rounded-2xl bg-primary p-8 text-primary-foreground lg:flex">
          <div>
            <p className="font-mono text-xs tracking-[0.18em] text-primary-foreground/70 uppercase">
              How it works
            </p>
            <p className="mt-3 text-2xl leading-snug font-semibold tracking-tight text-balance">
              Three taps from open time to confirmed booking.
            </p>
          </div>

          <ul className="flex flex-col gap-2">
            {PREVIEW_STEPS.map((step) => (
              <li
                key={step.time}
                className="flex items-center justify-between gap-4 rounded-xl bg-primary-foreground/10 px-4 py-3"
              >
                <div className="flex items-baseline gap-3">
                  <span className="font-mono text-base font-medium">{step.time}</span>
                  <span className="text-sm text-primary-foreground/75">{step.label}</span>
                </div>
                <span className="flex items-center gap-1 text-xs font-medium text-highlight">
                  <Check className="size-3.5" aria-hidden />
                  Open
                </span>
              </li>
            ))}
          </ul>

          <p className="text-sm leading-relaxed text-primary-foreground/70">
            Your bookings live in one place, and cancelling takes a single tap.
          </p>
        </aside>
      </div>
    </main>
  )
}
