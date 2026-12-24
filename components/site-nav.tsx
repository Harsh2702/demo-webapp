'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  CalendarClock,
  CalendarDays,
  Home,
  LayoutDashboard,
  LogIn,
  LogOut,
  type LucideIcon,
} from 'lucide-react'

import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'
import { cn } from '@/lib/utils'

type NavItem = {
  href: string
  label: string
  icon: LucideIcon
}

export function SiteNav({
  email,
  isAdmin,
}: {
  email: string | null
  isAdmin: boolean
}) {
  const pathname = usePathname()
  const [currentEmail, setCurrentEmail] = useState(email)
  const [admin, setAdmin] = useState(isAdmin)
  const [signingOut, setSigningOut] = useState(false)

  useEffect(() => {
    setCurrentEmail(email)
    setAdmin(isAdmin)
  }, [email, isAdmin])

  useEffect(() => {
    const supabase = createClient()
    const { data } = supabase.auth.onAuthStateChange(async (event, session) => {
      const nextEmail = session?.user?.email ?? null
      setCurrentEmail(nextEmail)

      if (!session?.user) {
        setAdmin(false)
        return
      }

      if (event === 'SIGNED_IN') {
        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', session.user.id)
          .maybeSingle()
        setAdmin(profile?.role === 'admin')
      }
    })

    return () => data.subscription.unsubscribe()
  }, [])

  const items: NavItem[] = [
    { href: '/', label: 'Home', icon: Home },
    { href: '/book', label: 'Book', icon: CalendarDays },
    { href: '/bookings', label: 'My bookings', icon: CalendarClock },
    ...(admin ? [{ href: '/admin', label: 'Admin', icon: LayoutDashboard }] : []),
  ]

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`)

  const handleSignOut = async () => {
    setSigningOut(true)
    const supabase = createClient()
    await supabase.auth.signOut()
    window.location.assign('/')
  }

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-border/70 bg-background/85 backdrop-blur">
        <div className="mx-auto flex h-16 w-full max-w-5xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link
            href="/"
            className="flex shrink-0 items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <span className="grid size-8 place-items-center rounded-lg bg-primary text-primary-foreground">
              <CalendarClock className="size-4.5" aria-hidden />
            </span>
            <span className="text-[1.05rem] font-semibold tracking-tight">Bookify</span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={cn(
                  'rounded-lg px-3 py-2 text-sm transition-colors',
                  isActive(item.href)
                    ? 'bg-secondary font-medium text-secondary-foreground'
                    : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="flex min-w-0 items-center gap-2">
            {currentEmail ? (
              <>
                <span className="hidden max-w-52 truncate text-xs text-muted-foreground lg:inline">
                  {currentEmail}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="lg"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  className="hidden h-9 gap-1.5 rounded-lg px-3 text-sm sm:inline-flex"
                >
                  <LogOut className="size-4" aria-hidden />
                  {signingOut ? 'Signing out…' : 'Sign out'}
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-lg"
                  onClick={handleSignOut}
                  disabled={signingOut}
                  aria-label="Sign out"
                  className="rounded-lg sm:hidden"
                >
                  <LogOut className="size-4.5" aria-hidden />
                </Button>
              </>
            ) : (
              <Link
                href="/login"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
              >
                <LogIn className="size-4" aria-hidden />
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border/70 bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
      >
        <ul className="mx-auto flex max-w-md items-stretch px-2">
          {items.map((item) => {
            const Icon = item.icon
            const active = isActive(item.href)
            return (
              <li key={item.href} className="flex-1">
                <Link
                  href={item.href}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex flex-col items-center gap-0.5 rounded-lg px-1 py-2.5 text-[11px] font-medium transition-colors',
                    active ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Icon className="size-5" aria-hidden />
                  {item.label}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>
    </>
  )
}
