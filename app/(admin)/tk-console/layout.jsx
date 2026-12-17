import { createClient } from '@/utils/supabase/server'
import { isAdminUser } from '@/utils/auth/admin'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { MdErrorOutline } from 'react-icons/md'
import AdminClientLayout from './AdminClientLayout'

export const metadata = {
  robots: {
    index: false,
    follow: false,
  },
}

export default async function AdminLayout({ children }) {
  const supabase = await createClient()

  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    redirect('/tk-console/login')
  }

  if (!isAdminUser(user)) {
    return (
      <div className="relative min-h-screen bg-surface text-on-surface flex items-center justify-center p-4 overflow-hidden">
        <div className="hero-grid-bg absolute inset-0 pointer-events-none" aria-hidden="true" />
        <div className="relative z-10 max-w-sm w-full p-6 sm:p-8 bg-surface-panel rounded-[8px] border border-outline shadow-[0_1px_3px_rgba(15,23,42,0.04)] text-center">
          <div className="w-11 h-11 rounded-[6px] bg-red-50 border border-red-200 text-red-600 flex items-center justify-center mx-auto mb-4">
            <MdErrorOutline className="text-[22px]" aria-hidden="true" />
          </div>
          <span className="font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
            403 / FORBIDDEN
          </span>
          <h1 className="font-display text-xl font-semibold text-on-surface mt-1 mb-2">
            Access Denied
          </h1>
          <p className="text-sm text-on-surface-body mb-6">
            อีเมล <span className="font-mono text-xs text-on-surface">{user.email}</span> ไม่มีสิทธิ์เข้าถึงหน้านี้
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center w-full px-4 py-2.5 bg-slate-cta hover:bg-primary text-on-primary rounded-[6px] text-sm font-medium transition-colors duration-150"
          >
            กลับสู่หน้าหลัก
          </Link>
        </div>
      </div>
    )
  }

  return (
    <AdminClientLayout user={user}>
      {children}
    </AdminClientLayout>
  )
}
