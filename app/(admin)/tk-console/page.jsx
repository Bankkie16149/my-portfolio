"use client";
import { useState, useEffect, useCallback } from 'react';
import { createClient } from '@/utils/supabase/client';
import { MdRefresh } from 'react-icons/md';
import { Spinner, Skeleton, TopLoadingBar, WakeUpNotice } from '@/app/components/LoadingPrimitives';

export default function AdminDashboard() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [clearing, setClearing] = useState(false);

  const loadLogs = useCallback(async () => {
    const supabase = createClient();
    const { data, error } = await supabase
      .from('VisitorLog')
      .select('*')
      .order('visitedAt', { ascending: false });

    if (!error && data) {
      setLogs(data);
    }
    setLoading(false);
  }, []);

  const handleRefresh = async () => {
    setLoading(true);
    await loadLogs();
  };

  useEffect(() => {
    let active = true;
    const supabase = createClient();
    supabase
      .from('VisitorLog')
      .select('*')
      .order('visitedAt', { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (!error && data) setLogs(data);
        setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const clearLogs = async () => {
    if (!confirm('คุณต้องการลบข้อมูลสถิติทั้งหมดใช่หรือไม่?')) return;

    setClearing(true);
    try {
      const supabase = createClient();
      const { error } = await supabase
        .from('VisitorLog')
        .delete()
        .neq('id', '00000000-0000-0000-0000-000000000000');
      if (!error) await handleRefresh();
    } finally {
      setClearing(false);
    }
  };

  // Stats calculation
  const totalVisits = logs.length;
  const uniqueIPs = new Set(logs.map((log) => log.ipAddress)).size;
  const todayVisits = logs.filter((log) => {
    let ds = log.visitedAt;
    if (!ds.endsWith('Z') && !ds.includes('+')) ds += 'Z';
    const logDate = new Date(ds).toDateString();
    const today = new Date().toDateString();
    return logDate === today;
  }).length;

  // Chart calculation (Last 7 Days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d;
  });

  const chartData = last7Days.map((date) => {
    const count = logs.filter((log) => {
      let ds = log.visitedAt;
      if (!ds.endsWith('Z') && !ds.includes('+')) ds += 'Z';
      return new Date(ds).toDateString() === date.toDateString();
    }).length;
    const days = ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'];
    return { day: days[date.getDay()], count };
  });

  const maxCount = Math.max(...chartData.map((d) => d.count), 1);

  // Browser breakdown
  const direct = logs.filter((l) => !l.browser?.includes('Chrome') && !l.browser?.includes('Safari')).length;
  const chrome = logs.filter((l) => l.browser?.includes('Chrome')).length;
  const safari = logs.filter((l) => l.browser?.includes('Safari')).length;

  const originTotal = totalVisits || 1;
  const chromePct = Math.round((chrome / originTotal) * 100);
  const safariPct = Math.round((safari / originTotal) * 100);
  const directPct = Math.round((direct / originTotal) * 100);

  const sectionCounts = logs.reduce((acc, log) => {
    const sec = log.sectionViewed || 'หน้าแรก (Home Overview)';
    acc[sec] = (acc[sec] || 0) + 1;
    return acc;
  }, {});
  let mostViewedSection = loading ? 'กำลังโหลด...' : 'ยังไม่มีข้อมูล';
  let maxSectionCount = 0;
  for (const [sec, count] of Object.entries(sectionCounts)) {
    if (count > maxSectionCount) {
      maxSectionCount = count;
      mostViewedSection = sec;
    }
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <TopLoadingBar active={loading || clearing} />

      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-outline">
        <div>
          <span className="font-mono text-[11px] font-medium text-on-surface-muted uppercase tracking-wider">
            ADMIN / OVERVIEW
          </span>
          <h1 className="font-display text-lg sm:text-xl md:text-2xl font-semibold tracking-[-0.02em] leading-tight text-on-surface mt-0.5">
            สถิติผู้เข้าชมพอร์ตโฟลิโอ
          </h1>
          <p className="text-xs text-on-surface-body mt-0.5">
            สรุปภาพรวม แนวโน้มรายสัปดาห์ และสัดส่วนเบราว์เซอร์
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <button
            type="button"
            disabled={loading || clearing}
            onClick={handleRefresh}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-[6px] border border-outline-strong bg-surface-panel text-on-surface hover:border-on-surface disabled:opacity-60 transition-colors cursor-pointer"
          >
            <MdRefresh className={`text-[14px] ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
            <span>{loading ? 'กำลังโหลด...' : 'รีเฟรช'}</span>
          </button>
          <button
            type="button"
            disabled={loading || clearing}
            onClick={clearLogs}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-[6px] border border-red-200 bg-surface-panel text-red-600 hover:bg-red-50 hover:border-red-300 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {clearing && <Spinner size="xs" />}
            <span>{clearing ? 'กำลังลบ...' : 'ล้างสถิติ'}</span>
          </button>
        </div>
      </div>

      <WakeUpNotice active={loading || clearing} message="กำลังปลุกเซิร์ฟเวอร์และดึงข้อมูลสถิติ..." />

      {/* Overview KPI Cards (2-col on mobile, 4-col on lg) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-surface-panel border border-outline rounded-[8px] p-3.5 sm:p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-1.5">
            <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-on-surface-muted truncate">
              TOTAL VISITS
            </span>
            <span className="hidden sm:inline-block px-1.5 py-0.5 rounded-[4px] bg-accent-subtle text-primary font-mono text-[10px] font-medium shrink-0">
              ACTIVE
            </span>
          </div>
          <div>
            {loading ? (
              <Skeleton className="h-7 sm:h-8 w-16 my-0.5" />
            ) : (
              <div className="font-display text-xl sm:text-2xl font-bold text-on-surface tabular-nums">
                {totalVisits}
              </div>
            )}
            <p className="text-[11px] sm:text-xs text-on-surface-muted mt-0.5">ผู้เข้าชมทั้งหมด</p>
          </div>
        </div>

        <div className="bg-surface-panel border border-outline rounded-[8px] p-3.5 sm:p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-1.5">
            <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-on-surface-muted truncate">
              UNIQUE IP
            </span>
            <span className="hidden sm:inline-block px-1.5 py-0.5 rounded-[4px] border border-outline bg-surface text-on-surface-muted font-mono text-[10px] shrink-0">
              DISTINCT
            </span>
          </div>
          <div>
            {loading ? (
              <Skeleton className="h-7 sm:h-8 w-14 my-0.5" />
            ) : (
              <div className="font-display text-xl sm:text-2xl font-bold text-on-surface tabular-nums">
                {uniqueIPs}
              </div>
            )}
            <p className="text-[11px] sm:text-xs text-on-surface-muted mt-0.5">ผู้เข้าชมไม่ซ้ำ</p>
          </div>
        </div>

        <div className="bg-surface-panel border border-outline rounded-[8px] p-3.5 sm:p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-2">
          <div className="flex items-center justify-between gap-1.5">
            <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-on-surface-muted truncate">
              TODAY
            </span>
            <span className="hidden sm:inline-block px-1.5 py-0.5 rounded-[4px] border border-outline bg-surface text-on-surface-muted font-mono text-[10px] shrink-0">
              24H
            </span>
          </div>
          <div>
            {loading ? (
              <Skeleton className="h-7 sm:h-8 w-12 my-0.5" />
            ) : (
              <div className="font-display text-xl sm:text-2xl font-bold text-on-surface tabular-nums">
                {todayVisits}
              </div>
            )}
            <p className="text-[11px] sm:text-xs text-on-surface-muted mt-0.5">เข้าชมวันนี้</p>
          </div>
        </div>

        <div className="bg-surface-panel border border-outline rounded-[8px] p-3.5 sm:p-4 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between gap-2 min-w-0">
          <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-wider text-on-surface-muted">
            TOP SECTION
          </span>
          <div className="min-w-0">
            {loading ? (
              <Skeleton className="h-5 sm:h-6 w-28 my-1" />
            ) : (
              <div
                className="font-display text-sm sm:text-base font-semibold text-on-surface truncate"
                title={mostViewedSection}
              >
                {mostViewedSection}
              </div>
            )}
            <p className="text-[11px] sm:text-xs text-on-surface-muted mt-0.5">ส่วนที่สนใจมากสุด</p>
          </div>
        </div>
      </div>

      {/* Traffic Trends & Browser Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* 7-Day Bar Chart */}
        <div className="lg:col-span-8 bg-surface-panel border border-outline rounded-[8px] p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div className="flex items-baseline justify-between gap-2 pb-3 border-b border-outline">
            <div>
              <h2 className="font-display text-sm sm:text-base font-semibold text-on-surface">
                สถิติการเข้าชมรายวัน (7 วันล่าสุด)
              </h2>
              <p className="text-[11px] sm:text-xs text-on-surface-muted mt-0.5">
                แนวโน้มจำนวนครั้งที่เปิดดูเว็บไซต์ในสัปดาห์นี้
              </p>
            </div>
            <span className="font-mono text-[10px] sm:text-[11px] text-on-surface-muted uppercase shrink-0">
              7D TREND
            </span>
          </div>

          <div className="pt-5 pb-1">
            <div className="relative w-full h-44 sm:h-52 flex items-end justify-between gap-1.5 sm:gap-2 px-1">
              {chartData.map((d, i) => {
                const heightPct = maxCount === 0 ? 0 : (d.count / maxCount) * 100;
                return (
                  <div key={i} className="flex flex-col items-center gap-1.5 flex-1 group">
                    <div className="w-full relative h-32 sm:h-40 flex items-end justify-center">
                      <div
                        className="w-full max-w-[1.5rem] sm:max-w-[1.85rem] bg-primary/30 group-hover:bg-primary rounded-t-[4px] transition-colors duration-200 relative"
                        style={{ height: `${heightPct}%`, minHeight: d.count > 0 ? '6px' : '0' }}
                      >
                        {d.count > 0 && (
                          <div className="absolute -top-5 left-1/2 -translate-x-1/2 font-mono text-[10px] text-on-surface-muted group-hover:text-on-surface font-medium tabular-nums">
                            {d.count}
                          </div>
                        )}
                      </div>
                    </div>
                    <span className="font-mono text-[10px] sm:text-[11px] text-on-surface-muted">
                      {d.day}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Browser Breakdown */}
        <div className="lg:col-span-4 bg-surface-panel border border-outline rounded-[8px] p-4 sm:p-5 shadow-[0_1px_3px_rgba(15,23,42,0.04)] flex flex-col justify-between">
          <div>
            <div className="pb-3 border-b border-outline">
              <h2 className="font-display text-sm sm:text-base font-semibold text-on-surface">
                สัดส่วนเบราว์เซอร์
              </h2>
              <p className="text-[11px] sm:text-xs text-on-surface-muted mt-0.5">
                เบราว์เซอร์ที่ผู้เข้าชมใช้งานมากที่สุด
              </p>
            </div>

            <div className="space-y-3.5 pt-4">
              <div>
                <div className="flex justify-between text-xs font-medium text-on-surface mb-1.5">
                  <span>Google Chrome</span>
                  <span className="font-mono text-on-surface-muted tabular-nums">{chromePct}%</span>
                </div>
                <div className="w-full h-1.5 bg-surface-subtle rounded-full overflow-hidden">
                  <div
                    className="h-full bg-primary rounded-full transition-all duration-700"
                    style={{ width: `${chromePct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-on-surface mb-1.5">
                  <span>Apple Safari</span>
                  <span className="font-mono text-on-surface-muted tabular-nums">{safariPct}%</span>
                </div>
                <div className="w-full h-1.5 bg-surface-subtle rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-cta rounded-full transition-all duration-700"
                    style={{ width: `${safariPct}%` }}
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs font-medium text-on-surface mb-1.5">
                  <span>อื่นๆ (Others)</span>
                  <span className="font-mono text-on-surface-muted tabular-nums">{directPct}%</span>
                </div>
                <div className="w-full h-1.5 bg-surface-subtle rounded-full overflow-hidden">
                  <div
                    className="h-full bg-outline-strong rounded-full transition-all duration-700"
                    style={{ width: `${directPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
