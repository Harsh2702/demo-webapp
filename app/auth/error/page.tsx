import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'Sign-in link problem',
}

export default function AuthErrorPage() {
  return (
    <main className="mx-auto flex w-full max-w-md flex-col items-start gap-4 px-4 pt-16 pb-28 sm:px-6 md:pb-16">
      <p className="font-mono text-xs tracking-[0.18em] text-primary uppercase">
        Link expired
      </p>
      <h1 className="text-3xl font-semibold tracking-tight text-balance">
        That sign-in link didn&apos;t work.
      </h1>
      <p className="text-sm leading-relaxed text-pretty text-muted-foreground">
        Confirmation links can only be used once and expire after a while. Try signing in,
        or create a new link by signing up again.
      </p>
      <Link
        href="/login"
        className="mt-2 inline-flex h-11 items-center rounded-xl bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
      >
        Back to sign in
      </Link>
    </main>
  )
}
