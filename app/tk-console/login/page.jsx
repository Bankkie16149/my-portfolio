'use client'

import { createClient } from '@/utils/supabase/client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { MdLockOutline } from 'react-icons/md'
import { Spinner, TopLoadingBar, WakeUpNotice } from '@/app/components/LoadingPrimitives'

export default function LoginPage() {
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errorMsg, setErrorMsg] = useState('')
  const router = useRouter()
  const supabase = createClient()

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    setErrorMsg('')

    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    })

    if (error) {
      setErrorMsg('อีเมลหรือรหัสผ่านไม่ถูกต้อง')
      setLoading(false)
    } else {
      router.push('/tk-console')
    }
  }

  return (
    <div className="relative min-h-screen bg-surface text-on-surface flex flex-col items-center justify-center p-4 sm:p-6 overflow-hidden">
      <TopLoadingBar active={loading} />
      <div className="hero-grid-bg absolute inset-0 pointer-events-none" aria-hidden="true" />

      <div className="relative z-10 w-full max-w-sm">
        <div className="mb-5 flex items-center justify-between px-1">
          <Link
            href="/"
            className="font-mono text-xs font-semibold tracking-wider uppercase text-on-surface hover:opacity-75 transition-opacity"
          >
            TANAKORN
          </Link>
          <span className="font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
            ADMIN / AUTH
          </span>
        </div>

        <div className="bg-surface-panel border border-outline rounded-[8px] p-5 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)]">
          <div className="flex items-center gap-3 pb-5 mb-6 border-b border-outline">
            <div className="w-9 h-9 rounded-[6px] border border-outline bg-surface-subtle text-on-surface flex items-center justify-center shrink-0">
              <MdLockOutline className="text-[18px]" aria-hidden="true" />
            </div>
            <div>
              <h1 className="font-display text-lg font-semibold tracking-[-0.015em] text-on-surface">
                Admin Login
              </h1>
              <p className="text-xs text-on-surface-muted">
                ลงชื่อเข้าใช้เพื่อจัดการระบบหลังบ้าน
              </p>
            </div>
          </div>

          {errorMsg && (
            <div className="mb-5 px-3.5 py-2.5 rounded-[6px] bg-red-50 border border-red-200 text-red-700 text-xs font-medium">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block font-mono text-[11px] font-medium uppercase tracking-wider text-on-surface-muted mb-1.5"
              >
                Email
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-surface border border-outline rounded-[6px] text-sm text-on-surface placeholder:text-on-surface-muted/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-colors"
                placeholder="admin@example.com"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block font-mono text-[11px] font-medium uppercase tracking-wider text-on-surface-muted mb-1.5"
              >
                Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-surface border border-outline rounded-[6px] text-sm text-on-surface placeholder:text-on-surface-muted/60 focus:outline-none focus:border-primary focus:ring-2 focus:ring-primary/15 transition-colors"
                placeholder="••••••••"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full mt-2 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-[6px] bg-slate-cta hover:bg-primary disabled:opacity-60 text-on-primary text-sm font-medium transition-colors duration-150 cursor-pointer"
            >
              {loading && <Spinner size="xs" />}
              <span>{loading ? 'กำลังตรวจสอบ...' : 'เข้าสู่ระบบ'}</span>
            </button>

            <div className="flex justify-center">
              <WakeUpNotice active={loading} message="กำลังปลุกเซิร์ฟเวอร์เพื่อยืนยันตัวตน..." />
            </div>
          </form>

          <div className="mt-6 pt-4 border-t border-outline text-center">
            <Link
              href="/"
              className="text-xs font-medium text-on-surface-muted hover:text-on-surface transition-colors"
            >
              กลับหน้าเว็บไซต์
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
