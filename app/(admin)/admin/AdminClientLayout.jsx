'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { MdLogout } from 'react-icons/md'
import { createClient } from '@/utils/supabase/client'

export default function AdminClientLayout({ user, children }) {
  const [liveCount, setLiveCount] = useState(0)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    const fetchLiveCount = async () => {
      const supabase = createClient()
      const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000).toISOString()

      const { count } = await supabase
        .from('VisitorLog')
        .select('*', { count: 'exact', head: true })
        .gte('visitedAt', fiveMinutesAgo)

      if (count !== null) setLiveCount(count)
    }

    fetchLiveCount()
    const interval = setInterval(fetchLiveCount, 30000)
    return () => clearInterval(interval)
  }, [])

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  const navLinks = [
    { href: '/admin', label: 'ภาพรวม' },
    { href: '/admin/content', label: 'จัดการเนื้อหา' },
    { href: '/admin/analytics', label: 'รายละเอียด Log' },
  ]

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col">
      {/* Sticky Frosted Monochrome Header */}
      <header className="sticky top-0 z-40 bg-surface/75 backdrop-blur-md border-b border-outline/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 md:px-8 h-14 flex items-center justify-between gap-3">
          {/* Left: Brand & Desktop Nav Links */}
          <div className="flex items-center gap-5 sm:gap-6 min-w-0">
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 text-on-surface hover:opacity-75 transition-opacity shrink-0"
            >
              <span className="font-mono text-xs font-semibold tracking-wider uppercase">
                TANAKORN
              </span>
              <span className="font-mono text-[11px] text-on-surface-muted hidden sm:inline">
                / ADMIN
              </span>
            </Link>

            <nav aria-label="Admin navigation" className="hidden sm:flex items-center gap-5">
              {navLinks.map((item) => {
                const isActive = pathname === item.href
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    aria-current={isActive ? 'page' : undefined}
                    className={`text-sm transition-colors duration-150 whitespace-nowrap ${
                      isActive
                        ? 'font-semibold text-on-surface'
                        : 'font-medium text-on-surface-muted hover:text-on-surface'
                    }`}
                  >
                    {item.label}
                  </Link>
                )
              })}
            </nav>
          </div>

          {/* Right: Live Pill, Back to Site & Sign Out */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="hidden md:inline-flex items-center gap-1.5 px-2 py-1 rounded-[4px] border border-outline bg-surface-panel font-mono text-[10px] text-on-surface-body">
              <span className="relative flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-primary"></span>
              </span>
              <span className="tabular-nums">LIVE: {liveCount}</span>
            </div>

            <Link
              href="/"
              className="inline-flex items-center px-2.5 sm:px-3 py-1.5 text-xs font-medium text-on-surface bg-surface-panel border border-outline-strong hover:border-on-surface rounded-[6px] transition-colors whitespace-nowrap"
            >
              กลับหน้าหลัก
            </Link>

            <button
              type="button"
              onClick={handleSignOut}
              title={`ออกจากระบบ (${user?.email || 'Admin'})`}
              aria-label="ออกจากระบบ"
              className="inline-flex items-center justify-center w-8 h-8 rounded-[6px] border border-outline bg-surface-panel text-on-surface-muted hover:border-red-300 hover:text-red-600 transition-colors cursor-pointer"
            >
              <MdLogout className="text-[15px]" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Mobile Sub-Nav Row (< sm) */}
        <nav
          aria-label="Mobile admin navigation"
          className="sm:hidden border-t border-outline/60 px-4 h-10 flex items-center justify-between"
        >
          <div className="flex items-center gap-5">
            {navLinks.map((item) => {
              const isActive = pathname === item.href
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={isActive ? 'page' : undefined}
                  className={`text-xs transition-colors duration-150 whitespace-nowrap ${
                    isActive
                      ? 'font-semibold text-on-surface'
                      : 'font-medium text-on-surface-muted hover:text-on-surface'
                  }`}
                >
                  {item.label}
                </Link>
              )
            })}
          </div>
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-on-surface-muted tabular-nums">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
            LIVE: {liveCount}
          </span>
        </nav>

        {/* Subtle Bottom Soft Fade */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 -bottom-3 h-3 bg-gradient-to-b from-surface/60 to-transparent"
        />
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 md:px-8 py-5 sm:py-7 md:py-8">
        {children}
      </main>
    </div>
  )
}
