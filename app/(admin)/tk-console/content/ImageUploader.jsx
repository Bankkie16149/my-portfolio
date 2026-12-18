'use client'

import { useState, useRef } from 'react'
import { MdUpload, MdClose } from 'react-icons/md'
import { Spinner, Skeleton, WakeUpNotice } from '@/app/components/LoadingPrimitives'

export default function ImageUploader({
  label,
  value = '',
  onChange,
  folder = 'general',
  placeholder = '/path/to/image.jpg หรือ URL',
}) {
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const inputRef = useRef(null)

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    setUploading(true)
    setError('')

    try {
      const formData = new FormData()
      formData.append('file', file)
      formData.append('folder', folder)

      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        body: formData,
      })
      const data = await res.json()

      if (!res.ok) {
        setError(data.error || 'อัปโหลดไม่สำเร็จ')
      } else if (data.url) {
        onChange(data.url)
      }
    } catch {
      setError('เกิดข้อผิดพลาดในการอัปโหลด')
    } finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block font-mono text-[10px] font-medium uppercase tracking-wider text-on-surface-muted">
          {label}
        </label>
      )}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        {uploading ? (
          <Skeleton className="w-12 h-12 rounded-[6px] border border-outline shrink-0" />
        ) : (
          value && (
            <div className="relative w-12 h-12 rounded-[6px] border border-outline bg-surface-subtle overflow-hidden shrink-0">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={value} alt="Preview" className="w-full h-full object-cover" />
              <button
                type="button"
                onClick={() => onChange('')}
                aria-label="ลบรูปภาพ"
                className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-on-surface/80 text-on-primary flex items-center justify-center cursor-pointer"
              >
                <MdClose className="text-[11px]" />
              </button>
            </div>
          )
        )}

        <input
          type="text"
          value={value}
          disabled={uploading}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1 min-w-0 px-3 py-2 bg-surface border border-outline rounded-[6px] text-xs text-on-surface placeholder:text-on-surface-muted/60 focus:outline-none focus:border-primary disabled:opacity-60"
        />

        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileChange}
          className="hidden"
        />

        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-[6px] border border-outline-strong bg-surface-panel text-on-surface text-xs font-medium hover:border-on-surface disabled:opacity-60 transition-colors cursor-pointer shrink-0"
        >
          {uploading ? (
            <Spinner size="xs" className="text-primary" />
          ) : (
            <MdUpload className="text-[15px]" aria-hidden="true" />
          )}
          <span>{uploading ? 'กำลังอัปโหลด...' : 'อัปโหลดรูป'}</span>
        </button>
      </div>
      <WakeUpNotice active={uploading} message="กำลังปลุกเซิร์ฟเวอร์และอัปโหลดรูปภาพ..." />
      {error && <p className="text-[11px] text-red-600">{error}</p>}
    </div>
  )
}
