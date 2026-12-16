'use client'

import { useState, useEffect, useCallback } from 'react'
import {
  MdSmartphone,
  MdDesktopWindows,
  MdTabletMac,
  MdDownload,
  MdDeleteOutline,
  MdRefresh,
} from 'react-icons/md'
import { useLanguage } from '@/app/context/LanguageContext'

export default function AnalyticsAdmin() {
  const [visitors, setVisitors] = useState([])
  const [loading, setLoading] = useState(true)
  const [ipInfo, setIpInfo] = useState({})
  const [loadingLocations, setLoadingLocations] = useState(false)
  const { language } = useLanguage()

  const fetchVisitors = useCallback(async () => {
    setLoading(true)
    try {
      const res = await fetch('/api/visitors')
      const data = await res.json()
      const list = Array.isArray(data) ? data : []
      setVisitors(list)

      const uniqueIps = [...new Set(list.map((v) => v.ipAddress).filter(Boolean))]
      if (uniqueIps.length > 0) {
        setLoadingLocations(true)
        const ipRes = await fetch('/api/ip-info', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ips: uniqueIps }),
        })
        if (ipRes.ok) {
          const ipData = await ipRes.json()
          setIpInfo(ipData)
        }
        setLoadingLocations(false)
      } else {
        setIpInfo({})
      }
    } catch (error) {
      console.error('Error fetching visitors:', error)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchVisitors()
  }, [fetchVisitors])

  const handleClearLogs = async () => {
    if (
      !window.confirm(
        language === 'th'
          ? 'คุณแน่ใจหรือไม่ว่าต้องการลบประวัติการเข้าชมทั้งหมด?'
          : 'Are you sure you want to clear all visitor logs?'
      )
    )
      return

    try {
      setLoading(true)
      const res = await fetch('/api/visitors', { method: 'DELETE' })
      if (res.ok) {
        setVisitors([])
        setIpInfo({})
      }
    } catch (error) {
      console.error('Error clearing visitors:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleExportCsv = () => {
    if (visitors.length === 0) return

    const headers = ['Timestamp', 'IP Address', 'Section Viewed', 'OS', 'Browser', 'Device', 'Location', 'ISP']
    const escapeCell = (val) => `"${String(val ?? '').replace(/"/g, '""')}"`

    const rows = visitors.map((v) => {
      const loc = ipInfo[v.ipAddress]
      const isLocal =
        v.ipAddress === '::1' ||
        v.ipAddress === '127.0.0.1' ||
        v.ipAddress?.startsWith('192.168.') ||
        v.ipAddress?.startsWith('10.')
      return [
        v.visitedAt,
        v.ipAddress || 'Unknown',
        v.sectionViewed || 'หน้าแรก (Home Overview)',
        v.os || 'Unknown',
        v.browser || 'Unknown',
        v.device || 'Desktop',
        isLocal ? 'Local Network' : loc?.location || 'Unknown',
        loc?.isp || '-',
      ]
        .map(escapeCell)
        .join(',')
    })

    const csvContent = '\uFEFF' + [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `visitors_log_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleExportJson = () => {
    if (visitors.length === 0) return

    const exportData = visitors.map((v) => ({
      ...v,
      locationInfo: ipInfo[v.ipAddress] || null,
    }))

    const dataStr = JSON.stringify(exportData, null, 2)
    const blob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `visitors_log_${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const renderDeviceIcon = (deviceStr, osStr) => {
    const d = (deviceStr || '').toLowerCase()
    const o = (osStr || '').toLowerCase()
    if (d.includes('mobile') || d.includes('phone') || o.includes('android') || o.includes('ios')) {
      return <MdSmartphone className="text-[15px] text-on-surface-muted shrink-0" aria-hidden="true" />
    }
    if (d.includes('tablet') || d.includes('ipad')) {
      return <MdTabletMac className="text-[15px] text-on-surface-muted shrink-0" aria-hidden="true" />
    }
    return <MdDesktopWindows className="text-[15px] text-on-surface-muted shrink-0" aria-hidden="true" />
  }

  return (
    <div className="space-y-6 sm:space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-outline">
        <div>
          <span className="font-mono text-xs font-medium text-on-surface-muted uppercase tracking-wider">
            ADMIN / LOGS
          </span>
          <h1 className="font-display text-2xl sm:text-[30px] font-semibold tracking-[-0.02em] leading-tight text-on-surface mt-1">
            {language === 'th' ? 'รายละเอียดผู้เข้าชมทั้งหมด' : 'Visitor Logs'}
          </h1>
          <p className="text-xs sm:text-sm text-on-surface-body mt-1">
            {language === 'th'
              ? 'บันทึกการเข้าชมล่าสุด หน้าที่เปิดดู อุปกรณ์ IP และตำแหน่งคร่าว ๆ'
              : 'Recent visitor logs with section viewed, device, IP, and approximate location'}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={fetchVisitors}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[6px] border border-outline-strong bg-surface-panel text-on-surface hover:border-on-surface transition-colors cursor-pointer"
          >
            <MdRefresh className="text-[15px]" aria-hidden="true" />
            <span>{language === 'th' ? 'รีเฟรช' : 'Refresh'}</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            disabled={visitors.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[6px] border border-outline-strong bg-surface-panel text-on-surface hover:border-on-surface disabled:opacity-50 transition-colors cursor-pointer"
          >
            <MdDownload className="text-[15px]" aria-hidden="true" />
            <span>CSV</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            disabled={visitors.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[6px] bg-slate-cta hover:bg-primary disabled:opacity-50 text-on-primary transition-colors cursor-pointer"
          >
            <MdDownload className="text-[15px]" aria-hidden="true" />
            <span>JSON</span>
          </button>

          <button
            type="button"
            onClick={handleClearLogs}
            disabled={loading || visitors.length === 0}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-[6px] border border-red-200 bg-surface-panel text-red-600 hover:bg-red-50 hover:border-red-300 disabled:opacity-50 transition-colors cursor-pointer"
          >
            <MdDeleteOutline className="text-[15px]" aria-hidden="true" />
            <span>{language === 'th' ? 'ล้างประวัติ' : 'Clear Logs'}</span>
          </button>
        </div>
      </div>

      {/* Visitor Log Table */}
      <div className="bg-surface-panel border border-outline rounded-[8px] shadow-[0_1px_3px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[740px] text-left border-collapse">
            <thead>
              <tr className="bg-surface border-b border-outline font-mono text-[11px] uppercase tracking-wider text-on-surface-muted">
                <th className="px-4 sm:px-5 py-3 font-medium">เวลา</th>
                <th className="px-4 sm:px-5 py-3 font-medium">IP Address</th>
                <th className="px-4 sm:px-5 py-3 font-medium">หน้าที่เปิดดู</th>
                <th className="px-4 sm:px-5 py-3 font-medium">อุปกรณ์ &amp; เบราว์เซอร์</th>
                <th className="px-4 sm:px-5 py-3 font-medium text-right">ตำแหน่งคร่าว ๆ</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-xs">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-on-surface-muted">
                    กำลังโหลดข้อมูล...
                  </td>
                </tr>
              ) : visitors.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-10 text-center text-on-surface-muted">
                    ยังไม่มีข้อมูลผู้เข้าชม
                  </td>
                </tr>
              ) : (
                visitors.map((visitor) => {
                  let ds = visitor.visitedAt
                  if (ds && !ds.endsWith('Z') && !ds.includes('+')) ds += 'Z'
                  const date = new Date(ds)
                  const timeString = date.toLocaleString('th-TH', {
                    day: '2-digit',
                    month: 'short',
                    hour: '2-digit',
                    minute: '2-digit',
                  })

                  const diff = Math.floor((new Date() - date) / 1000)
                  let timeAgo = ''
                  if (diff < 60) timeAgo = 'เมื่อสักครู่'
                  else if (diff < 3600) timeAgo = Math.floor(diff / 60) + ' นาทีที่แล้ว'
                  else if (diff < 86400) timeAgo = Math.floor(diff / 3600) + ' ชม. ที่แล้ว'
                  else timeAgo = Math.floor(diff / 86400) + ' วันที่แล้ว'

                  const isLocal =
                    visitor.ipAddress === '::1' ||
                    visitor.ipAddress === '127.0.0.1' ||
                    visitor.ipAddress?.startsWith('192.168.') ||
                    visitor.ipAddress?.startsWith('10.')

                  const loc = ipInfo[visitor.ipAddress]

                  return (
                    <tr key={visitor.id} className="hover:bg-surface/70 transition-colors">
                      <td className="px-4 sm:px-5 py-3.5 whitespace-nowrap font-mono tabular-nums">
                        <span className="font-medium text-on-surface">{timeAgo}</span>
                        <span className="block text-[10px] text-on-surface-muted">{timeString}</span>
                      </td>
                      <td className="px-4 sm:px-5 py-3.5 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-[4px] bg-surface border border-outline text-on-surface font-mono text-[11px]">
                          {visitor.ipAddress || 'Unknown'}
                        </span>
                      </td>
                      <td className="px-4 sm:px-5 py-3.5">
                        <span className="font-medium text-on-surface">
                          {visitor.sectionViewed || 'หน้าแรก (Home Overview)'}
                        </span>
                      </td>
                      <td className="px-4 sm:px-5 py-3.5 whitespace-nowrap text-on-surface-body">
                        <div className="flex items-center gap-1.5">
                          {renderDeviceIcon(visitor.device, visitor.os)}
                          <span>
                            {visitor.os || 'Unknown'} • {visitor.browser || 'Unknown'}
                          </span>
                        </div>
                      </td>
                      <td className="px-4 sm:px-5 py-3.5 whitespace-nowrap text-right">
                        {isLocal ? (
                          <span className="text-on-surface-muted">Local Network</span>
                        ) : loc ? (
                          <div>
                            <span className="block text-on-surface font-medium">{loc.location}</span>
                            {loc.isp && loc.isp !== 'Unknown' && (
                              <span className="block text-[10px] text-on-surface-muted">{loc.isp}</span>
                            )}
                          </div>
                        ) : loadingLocations ? (
                          <span className="text-on-surface-muted">กำลังค้นหา...</span>
                        ) : (
                          <span className="text-on-surface-muted">Unknown</span>
                        )}
                      </td>
                    </tr>
                  )
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="px-4 sm:px-5 py-3 bg-surface border-t border-outline flex items-center justify-between font-mono text-[11px] text-on-surface-muted">
          <span>ANONYMOUS ANALYTICS • SUPABASE</span>
          <span className="tabular-nums">{visitors.length} RECORDS</span>
        </div>
      </div>
    </div>
  )
}
