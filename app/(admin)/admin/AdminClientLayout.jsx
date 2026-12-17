'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useState, useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import {
  MdDashboard,
  MdEditNote,
  MdListAlt,
  MdLogout,
  MdMenu,
  MdClose,
  MdPublic,
} from 'react-icons/md'
import { createClient } from '@/utils/supabase/client'
import { SMOOTH_EASE } from '@/app/components/MotionPrimitives'

const NAV_LINKS = [
  { href: '/admin', label: 'ภาพรวม', Icon: MdDashboard },
  { href: '/admin/content', label: 'จัดการเนื้อหา', Icon: MdEditNote },
  { href: '/admin/analytics', label: 'รายละเอียด Log', Icon: MdListAlt },
]

export default function AdminClientLayout({ children }) {
  const [drawerOpen, setDrawerOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    if (!drawerOpen) return
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setDrawerOpen(false)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [drawerOpen])

  const handleSignOut = async () => {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.push('/admin/login')
  }

  const renderSidebarContent = (onNavigate) => (
    <div className="flex flex-col h-full justify-between">
      {/* Top: Brand + Navigation */}
      <div className="flex flex-col min-h-0 flex-1">
        <div className="h-14 px-5 border-b border-outline flex items-center justify-between shrink-0">
          <Link
            href="/admin"
            onClick={onNavigate}
            className="inline-flex items-center gap-1.5 text-on-surface hover:opacity-75 transition-opacity"
          >
            <span className="font-mono text-xs font-semibold tracking-wider uppercase">
              TANAKORN
            </span>
            <span className="font-mono text-[10px] text-on-surface-muted">/ ADMIN</span>
          </Link>

          {onNavigate && (
            <button
              type="button"
              onClick={onNavigate}
              aria-label="ปิดเมนู"
              className="lg:hidden inline-flex items-center justify-center w-8 h-8 rounded-[6px] text-on-surface-muted hover:text-on-surface hover:bg-surface transition-colors cursor-pointer"
            >
              <MdClose className="text-[18px]" aria-hidden="true" />
            </button>
          )}
        </div>

        <nav aria-label="Admin navigation" className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          <div className="px-2.5 pb-1.5 font-mono text-[10px] uppercase tracking-wider text-on-surface-muted">
            MENU
          </div>
          {NAV_LINKS.map(({ href, label, Icon }) => {
            const isActive = pathname === href
            return (
              <Link
                key={href}
                href={href}
                onClick={onNavigate}
                aria-current={isActive ? 'page' : undefined}
                className={`flex items-center gap-2.5 px-3 py-2 rounded-[6px] text-sm transition-colors duration-150 border ${
                  isActive
                    ? 'bg-surface border-outline font-semibold text-on-surface'
                    : 'border-transparent font-medium text-on-surface-muted hover:text-on-surface hover:bg-surface/60'
                }`}
              >
                <Icon
                  className={`text-[17px] shrink-0 ${isActive ? 'text-primary' : 'text-on-surface-muted'}`}
                  aria-hidden="true"
                />
                <span className="truncate">{label}</span>
              </Link>
            )
          })}
        </nav>
      </div>

      {/* Bottom: Back to Site & Sign Out */}
      <div className="p-3 border-t border-outline space-y-1.5 shrink-0">
        <Link
          href="/"
          onClick={onNavigate}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[6px] border border-outline-strong bg-surface-panel text-xs font-medium text-on-surface hover:border-on-surface transition-colors"
        >
          <MdPublic className="text-[15px] text-on-surface-muted" aria-hidden="true" />
          <span>กลับหน้าหลัก</span>
        </Link>

        <button
          type="button"
          onClick={handleSignOut}
          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[6px] border border-outline bg-surface-panel text-xs font-medium text-on-surface-muted hover:border-red-300 hover:text-red-600 transition-colors cursor-pointer"
        >
          <MdLogout className="text-[15px]" aria-hidden="true" />
          <span>ออกจากระบบ</span>
        </button>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-surface text-on-surface flex flex-col lg:flex-row">
      {/* Desktop Sticky Sidebar (lg+) */}
      <aside className="hidden lg:block w-56 shrink-0 bg-surface-panel border-r border-outline h-screen sticky top-0">
        {renderSidebarContent(undefined)}
      </aside>

      {/* Mobile & Tablet Top Bar (< lg) */}
      <header className="lg:hidden sticky top-0 z-40 h-14 px-4 bg-surface/85 backdrop-blur-md border-b border-outline flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            aria-label="เปิดเมนู Admin"
            aria-expanded={drawerOpen}
            className="inline-flex items-center justify-center w-9 h-9 rounded-[6px] border border-outline bg-surface-panel text-on-surface hover:border-outline-strong transition-colors cursor-pointer shrink-0"
          >
            <MdMenu className="text-[19px]" aria-hidden="true" />
          </button>
          <Link
            href="/admin"
            className="inline-flex items-center gap-1.5 text-on-surface truncate"
          >
            <span className="font-mono text-xs font-semibold tracking-wider uppercase">
              TANAKORN
            </span>
            <span className="font-mono text-[10px] text-on-surface-muted">/ ADMIN</span>
          </Link>
        </div>

        <Link
          href="/"
          className="inline-flex items-center px-2.5 py-1.5 rounded-[6px] border border-outline-strong bg-surface-panel text-xs font-medium text-on-surface hover:border-on-surface transition-colors shrink-0"
        >
          กลับหน้าหลัก
        </Link>
      </header>

      {/* Mobile & Tablet Slide-over Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <div className="lg:hidden fixed inset-0 z-50 flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={() => setDrawerOpen(false)}
              className="fixed inset-0 bg-obsidian/45 backdrop-blur-[2px]"
              aria-hidden="true"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: SMOOTH_EASE }}
              className="relative z-10 w-60 max-w-[80vw] bg-surface-panel border-r border-outline h-full shadow-xl"
            >
              {renderSidebarContent(() => setDrawerOpen(false))}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <main className="flex-1 min-w-0">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 lg:py-8">
          {children}
        </div>
      </main>
    </div>
  )
}
