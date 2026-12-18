'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import {
  MdAdd,
  MdEdit,
  MdDeleteOutline,
  MdSave,
  MdClose,
  MdVisibility,
  MdVisibilityOff,
  MdCheckCircleOutline,
} from 'react-icons/md'
import ImageUploader from './ImageUploader'
import { Spinner, TopLoadingBar, WakeUpNotice } from '@/app/components/LoadingPrimitives'

const TABS = [
  { id: 'profile', label: 'ข้อมูลส่วนตัว & Hero' },
  { id: 'educations', label: 'การศึกษา' },
  { id: 'skills', label: 'ทักษะ' },
  { id: 'projects', label: 'โปรเจกต์' },
  { id: 'personal_projects', label: 'โปรเจกต์ส่วนตัว' },
  { id: 'internships', label: 'การฝึกงาน' },
]

const ICON_OPTIONS = [
  { value: 'desktop', label: 'Desktop / Front-end' },
  { value: 'dns', label: 'Server / Back-end' },
  { value: 'widgets', label: 'Widgets / Framework' },
  { value: 'split', label: 'Git / Version Control' },
  { value: 'code', label: 'Code' },
  { value: 'storage', label: 'Database / Storage' },
  { value: 'layers', label: 'Design / Layers' },
  { value: 'build', label: 'Tools / DevOps' },
]

const inputCls =
  'w-full px-3 py-2 bg-surface border border-outline rounded-[6px] text-xs sm:text-sm text-on-surface placeholder:text-on-surface-muted/60 focus:outline-none focus:border-primary transition-colors'
const labelCls =
  'block font-mono text-[10px] font-medium uppercase tracking-wider text-on-surface-muted mb-1'

async function apiRequest(section, method, body, queryId) {
  const url = queryId
    ? `/api/admin/content/${section}?id=${encodeURIComponent(queryId)}`
    : `/api/admin/content/${section}`
  const res = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data.error || 'เกิดข้อผิดพลาดในการบันทึกข้อมูล')
  }
  return data
}

export default function ContentManagerClient({ initialData }) {
  const router = useRouter()
  const [activeTab, setActiveTab] = useState('profile')
  const [statusMsg, setStatusMsg] = useState(null) // { type: 'success' | 'error', text }
  const [pendingCount, setPendingCount] = useState(0)

  const trackBusy = async (fn) => {
    setPendingCount((c) => c + 1)
    try {
      return await fn()
    } finally {
      setPendingCount((c) => Math.max(0, c - 1))
    }
  }
  const isBusy = pendingCount > 0

  const [profile, setProfile] = useState(initialData.profile)
  const [educations, setEducations] = useState(initialData.educations || [])
  const [skillGroups, setSkillGroups] = useState(initialData.skillGroups || [])
  const [projects, setProjects] = useState(initialData.projects || [])
  const [personalProjects, setPersonalProjects] = useState(initialData.personalProjects || [])
  const [internships, setInternships] = useState(initialData.internships || [])

  const notify = (text, type = 'success') => {
    setStatusMsg({ type, text })
    setTimeout(() => setStatusMsg((prev) => (prev?.text === text ? null : prev)), 3500)
  }

  return (
    <div className="space-y-5 sm:space-y-6">
      <TopLoadingBar active={isBusy} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 pb-4 border-b border-outline">
        <div>
          <span className="font-mono text-[11px] font-medium text-on-surface-muted uppercase tracking-wider">
            ADMIN / CONTENT CMS
          </span>
          <h1 className="font-display text-lg sm:text-xl md:text-2xl font-semibold tracking-[-0.02em] leading-tight text-on-surface mt-0.5">
            จัดการเนื้อหาเว็บไซต์
          </h1>
          <p className="text-xs text-on-surface-body mt-0.5">
            เพิ่ม แก้ไข ลบ จัดลำดับ และอัปโหลดรูปภาพได้ครบทุก Section บนหน้าเว็บหลัก
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <WakeUpNotice active={isBusy} message="กำลังปลุกเซิร์ฟเวอร์และบันทึกข้อมูล..." />
          {statusMsg && (
            <div
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-medium border ${
                statusMsg.type === 'error'
                  ? 'bg-red-50 border-red-200 text-red-700'
                  : 'bg-accent-subtle border-primary/25 text-primary'
              }`}
            >
              <MdCheckCircleOutline className="text-[15px] shrink-0" aria-hidden="true" />
              <span>{statusMsg.text}</span>
            </div>
          )}
        </div>
      </div>

      {/* Migration Notice if DB tables aren't pushed yet */}
      {initialData.source === 'fallback' && (
        <div className="p-4 rounded-[8px] border border-amber-200 bg-amber-50 text-amber-900 text-xs space-y-1">
          <p className="font-semibold">ยังไม่ได้ดัน Migration ตาราง CMS ขึ้น Supabase</p>
          <p className="text-amber-800">
            ตอนนี้แสดงข้อมูลตั้งต้นจากไฟล์ <code className="font-mono">portfolio.js</code> อยู่ — กรุณารัน{' '}
            <code className="font-mono font-semibold">npm run db:migrate</code> ก่อนเริ่มบันทึกหรือเพิ่มข้อมูลจริงครับ
          </p>
        </div>
      )}

      {/* Clean Navbar-style Section Tabs */}
      <div className="border-b border-outline overflow-x-auto">
        <div className="flex items-center gap-5 sm:gap-6 min-w-max pb-2.5">
          {TABS.map((tab) => {
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`text-xs sm:text-sm pb-2 -mb-[11px] border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                  isActive
                    ? 'border-on-surface font-semibold text-on-surface'
                    : 'border-transparent font-medium text-on-surface-muted hover:text-on-surface'
                }`}
              >
                {tab.label}
              </button>
            )
          })}
        </div>
      </div>

      {/* Tab Content */}
      {activeTab === 'profile' && (
        <ProfileEditor
          profile={profile}
          setProfile={setProfile}
          notify={notify}
          trackBusy={trackBusy}
          onSaved={() => router.refresh()}
        />
      )}

      {activeTab === 'educations' && (
        <EducationEditor
          items={educations}
          setItems={setEducations}
          notify={notify}
          trackBusy={trackBusy}
          onSaved={() => router.refresh()}
        />
      )}

      {activeTab === 'skills' && (
        <SkillsEditor
          groups={skillGroups}
          setGroups={setSkillGroups}
          notify={notify}
          trackBusy={trackBusy}
          onSaved={() => router.refresh()}
        />
      )}

      {activeTab === 'projects' && (
        <ProjectsEditor
          items={projects}
          setItems={setProjects}
          notify={notify}
          trackBusy={trackBusy}
          onSaved={() => router.refresh()}
        />
      )}

      {activeTab === 'personal_projects' && (
        <PersonalProjectsEditor
          items={personalProjects}
          setItems={setPersonalProjects}
          notify={notify}
          trackBusy={trackBusy}
          onSaved={() => router.refresh()}
        />
      )}

      {activeTab === 'internships' && (
        <InternshipsEditor
          items={internships}
          setItems={setInternships}
          notify={notify}
          trackBusy={trackBusy}
          onSaved={() => router.refresh()}
        />
      )}
    </div>
  )
}

/* ============================================================================
 * 1. PROFILE & HERO EDITOR
 * ========================================================================== */
function ProfileEditor({ profile, setProfile, notify, trackBusy, onSaved }) {
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await trackBusy(() =>
        apiRequest('profile', 'PATCH', {
          name_th: profile.nameTh,
          name_en: profile.nameEn,
          bio_th: profile.bioTh,
          bio_en: profile.bioEn,
          faculty_th: profile.facultyTh,
          faculty_en: profile.facultyEn,
          phone: profile.phone,
          email: profile.email,
          linkedin: profile.linkedin,
          github: profile.github,
          avatar_url: profile.avatarUrl,
          caption_left_th: profile.captionLeftTh,
          caption_left_en: profile.captionLeftEn,
          caption_right: profile.captionRight,
        })
      )
      notify('บันทึกข้อมูลส่วนตัวและ Hero เรียบร้อยแล้ว')
      onSaved()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface-panel border border-outline rounded-[8px] p-4 sm:p-6 shadow-[0_1px_3px_rgba(15,23,42,0.04)] space-y-5"
    >
      <ImageUploader
        label="รูปโปรไฟล์ (Hero Portrait)"
        value={profile.avatarUrl}
        onChange={(url) => setProfile({ ...profile, avatarUrl: url })}
        folder="profile"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>ชื่อ-นามสกุล (TH)</label>
          <input
            type="text"
            className={inputCls}
            value={profile.nameTh}
            onChange={(e) => setProfile({ ...profile, nameTh: e.target.value })}
            required
          />
        </div>
        <div>
          <label className={labelCls}>Full Name (EN)</label>
          <input
            type="text"
            className={inputCls}
            value={profile.nameEn}
            onChange={(e) => setProfile({ ...profile, nameEn: e.target.value })}
            required
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>คำแนะนำตัว (Bio TH)</label>
          <textarea
            rows={4}
            className={inputCls}
            value={profile.bioTh}
            onChange={(e) => setProfile({ ...profile, bioTh: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Bio (EN)</label>
          <textarea
            rows={4}
            className={inputCls}
            value={profile.bioEn}
            onChange={(e) => setProfile({ ...profile, bioEn: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>คณะ (TH)</label>
          <input
            type="text"
            className={inputCls}
            value={profile.facultyTh}
            onChange={(e) => setProfile({ ...profile, facultyTh: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Faculty (EN)</label>
          <input
            type="text"
            className={inputCls}
            value={profile.facultyEn}
            onChange={(e) => setProfile({ ...profile, facultyEn: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className={labelCls}>ป้ายใต้รูปซ้าย (TH)</label>
          <input
            type="text"
            className={inputCls}
            value={profile.captionLeftTh}
            onChange={(e) => setProfile({ ...profile, captionLeftTh: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Caption Left (EN)</label>
          <input
            type="text"
            className={inputCls}
            value={profile.captionLeftEn}
            onChange={(e) => setProfile({ ...profile, captionLeftEn: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>Caption Right</label>
          <input
            type="text"
            className={inputCls}
            value={profile.captionRight}
            onChange={(e) => setProfile({ ...profile, captionRight: e.target.value })}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Email</label>
          <input
            type="email"
            className={inputCls}
            value={profile.email}
            onChange={(e) => setProfile({ ...profile, email: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>เบอร์โทรศัพท์</label>
          <input
            type="text"
            className={inputCls}
            value={profile.phone}
            onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>LinkedIn URL</label>
          <input
            type="url"
            className={inputCls}
            value={profile.linkedin}
            onChange={(e) => setProfile({ ...profile, linkedin: e.target.value })}
          />
        </div>
        <div>
          <label className={labelCls}>GitHub URL</label>
          <input
            type="url"
            className={inputCls}
            value={profile.github}
            onChange={(e) => setProfile({ ...profile, github: e.target.value })}
          />
        </div>
      </div>

      <div className="pt-2 border-t border-outline flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-[6px] bg-slate-cta hover:bg-primary disabled:opacity-60 text-on-primary text-xs sm:text-sm font-medium transition-colors cursor-pointer"
        >
          {saving ? <Spinner size="xs" /> : <MdSave className="text-[16px]" aria-hidden="true" />}
          <span>{saving ? 'กำลังบันทึก...' : 'บันทึกข้อมูลส่วนตัว'}</span>
        </button>
      </div>
    </form>
  )
}

/* ============================================================================
 * 2. EDUCATION EDITOR
 * ========================================================================== */
const EMPTY_EDU = {
  schoolTh: '',
  schoolEn: '',
  degreeTh: '',
  degreeEn: '',
  yearsTh: '',
  yearsEn: '',
  sortOrder: 0,
  isVisible: true,
}

function EducationEditor({ items, setItems, notify, trackBusy, onSaved }) {
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState(null)

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        school_th: editing.schoolTh,
        school_en: editing.schoolEn,
        degree_th: editing.degreeTh,
        degree_en: editing.degreeEn,
        years_th: editing.yearsTh,
        years_en: editing.yearsEn,
        sort_order: Number(editing.sortOrder) || 0,
        is_visible: editing.isVisible,
      }

      if (editing.id) {
        const updated = await trackBusy(() => apiRequest('educations', 'PATCH', { id: editing.id, ...payload }))
        setItems((prev) =>
          prev
            .map((x) =>
              x.id === editing.id
                ? {
                    id: updated.id,
                    schoolTh: updated.school_th,
                    schoolEn: updated.school_en,
                    degreeTh: updated.degree_th,
                    degreeEn: updated.degree_en,
                    yearsTh: updated.years_th,
                    yearsEn: updated.years_en,
                    sortOrder: updated.sort_order,
                    isVisible: updated.is_visible,
                  }
                : x
            )
            .sort((a, b) => a.sortOrder - b.sortOrder)
        )
        notify('อัปเดตประวัติการศึกษาแล้ว')
      } else {
        const created = await trackBusy(() => apiRequest('educations', 'POST', payload))
        setItems((prev) =>
          [
            ...prev,
            {
              id: created.id,
              schoolTh: created.school_th,
              schoolEn: created.school_en,
              degreeTh: created.degree_th,
              degreeEn: created.degree_en,
              yearsTh: created.years_th,
              yearsEn: created.years_en,
              sortOrder: created.sort_order,
              isVisible: created.is_visible,
            },
          ].sort((a, b) => a.sortOrder - b.sortOrder)
        )
        notify('เพิ่มประวัติการศึกษาใหม่แล้ว')
      }
      setEditing(null)
      onSaved()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('ยืนยันการลบประวัติการศึกษานี้?')) return
    setBusyId(id)
    try {
      await trackBusy(() => apiRequest('educations', 'DELETE', null, id))
      setItems((prev) => prev.filter((x) => x.id !== id))
      notify('ลบรายการแล้ว')
      onSaved()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] text-on-surface-muted uppercase">
          {items.length} รายการ
        </span>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_EDU, sortOrder: items.length + 1 })}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-slate-cta hover:bg-primary text-on-primary text-xs font-medium transition-colors cursor-pointer"
        >
          <MdAdd className="text-[15px]" />
          <span>เพิ่มการศึกษา</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-surface-panel border border-primary/40 rounded-[8px] p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between pb-2 border-b border-outline">
            <h3 className="font-display text-sm font-semibold text-on-surface">
              {editing.id ? 'แก้ไขการศึกษา' : 'เพิ่มการศึกษาใหม่'}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-on-surface-muted hover:text-on-surface cursor-pointer"
            >
              <MdClose className="text-[18px]" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={labelCls}>สถาบัน (TH)</label>
              <input
                className={inputCls}
                value={editing.schoolTh}
                onChange={(e) => setEditing({ ...editing, schoolTh: e.target.value })}
                required
              />
            </div>
            <div>
              <label className={labelCls}>School / University (EN)</label>
              <input
                className={inputCls}
                value={editing.schoolEn}
                onChange={(e) => setEditing({ ...editing, schoolEn: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>คณะ / แผนการเรียน (TH)</label>
              <input
                className={inputCls}
                value={editing.degreeTh}
                onChange={(e) => setEditing({ ...editing, degreeTh: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Degree / Program (EN)</label>
              <input
                className={inputCls}
                value={editing.degreeEn}
                onChange={(e) => setEditing({ ...editing, degreeEn: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>ปีการศึกษา (TH)</label>
              <input
                className={inputCls}
                value={editing.yearsTh}
                onChange={(e) => setEditing({ ...editing, yearsTh: e.target.value })}
                placeholder="เช่น 2567 – ปัจจุบัน"
              />
            </div>
            <div>
              <label className={labelCls}>Years (EN)</label>
              <input
                className={inputCls}
                value={editing.yearsEn}
                onChange={(e) => setEditing({ ...editing, yearsEn: e.target.value })}
                placeholder="e.g. 2024 – Present"
              />
            </div>
            <div>
              <label className={labelCls}>ลำดับการแสดงผล</label>
              <input
                type="number"
                className={inputCls}
                value={editing.sortOrder}
                onChange={(e) => setEditing({ ...editing, sortOrder: e.target.value })}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isVisible}
                  onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
                />
                <span>แสดงบนหน้าเว็บหลัก</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-outline">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-3 py-1.5 rounded-[6px] border border-outline-strong text-xs text-on-surface cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[6px] bg-slate-cta hover:bg-primary disabled:opacity-60 text-on-primary text-xs font-medium cursor-pointer"
            >
              {saving ? <Spinner size="xs" /> : <MdSave className="text-[15px]" />}
              <span>{saving ? 'กำลังบันทึก...' : 'บันทึก'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {items.map((item) => {
          const isRowBusy = busyId === item.id
          return (
            <div
              key={item.id}
              className={`bg-surface-panel border border-outline rounded-[8px] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-opacity ${
                isRowBusy ? 'opacity-60 pointer-events-none' : ''
              }`}
            >
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-[4px] bg-surface border border-outline text-on-surface-muted">
                    #{item.sortOrder}
                  </span>
                  <h3 className="font-display text-sm font-semibold text-on-surface">
                    {item.schoolTh}
                  </h3>
                  {!item.isVisible && (
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-[4px] bg-surface-subtle text-on-surface-muted">
                      ซ่อนอยู่
                    </span>
                  )}
                </div>
                <p className="text-xs text-on-surface-body mt-0.5">{item.degreeTh}</p>
                <p className="font-mono text-[11px] text-on-surface-muted mt-0.5">{item.yearsTh}</p>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={isRowBusy}
                  onClick={() => setEditing(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-outline-strong text-xs text-on-surface hover:border-on-surface cursor-pointer"
                >
                  <MdEdit className="text-[14px]" />
                  <span>แก้ไข</span>
                </button>
                <button
                  type="button"
                  disabled={isRowBusy}
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-red-200 text-xs text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  {isRowBusy ? <Spinner size="xs" /> : <MdDeleteOutline className="text-[14px]" />}
                  <span>{isRowBusy ? 'กำลังลบ...' : 'ลบ'}</span>
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ============================================================================
 * 3. SKILLS EDITOR (GROUPS + SKILLS)
 * ========================================================================== */
function SkillsEditor({ groups, setGroups, notify, trackBusy, onSaved }) {
  const [newGroup, setNewGroup] = useState({ title: '', iconKey: 'code' })
  const [newSkillByGroup, setNewSkillByGroup] = useState({})
  const [busy, setBusy] = useState(false)
  const [busyKey, setBusyKey] = useState(null)

  const handleAddGroup = async (e) => {
    e.preventDefault()
    if (!newGroup.title.trim()) return
    setBusy(true)
    try {
      const created = await trackBusy(() =>
        apiRequest('skill_groups', 'POST', {
          title: newGroup.title.trim(),
          icon_key: newGroup.iconKey,
          sort_order: groups.length + 1,
          is_visible: true,
        })
      )
      setGroups((prev) => [
        ...prev,
        {
          id: created.id,
          title: created.title,
          iconKey: created.icon_key,
          sortOrder: created.sort_order,
          isVisible: created.is_visible,
          skills: [],
        },
      ])
      setNewGroup({ title: '', iconKey: 'code' })
      notify('เพิ่มหมวดหมู่ทักษะแล้ว')
      onSaved()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setBusy(false)
    }
  }

  const handleDeleteGroup = async (groupId) => {
    if (!confirm('ลบหมวดหมู่นี้และทักษะทั้งหมดภายใน?')) return
    setBusyKey(`del-group-${groupId}`)
    try {
      await trackBusy(() => apiRequest('skill_groups', 'DELETE', null, groupId))
      setGroups((prev) => prev.filter((g) => g.id !== groupId))
      notify('ลบหมวดหมู่ทักษะแล้ว')
      onSaved()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setBusyKey(null)
    }
  }

  const handleAddSkill = async (groupId) => {
    const draft = newSkillByGroup[groupId] || { name: '', percent: 70 }
    if (!draft.name?.trim()) return
    const targetGroup = groups.find((g) => g.id === groupId)
    setBusyKey(`add-skill-${groupId}`)
    try {
      const created = await trackBusy(() =>
        apiRequest('skills', 'POST', {
          group_id: groupId,
          name: draft.name.trim(),
          percent: Math.min(100, Math.max(0, Number(draft.percent) || 0)),
          sort_order: (targetGroup?.skills?.length || 0) + 1,
        })
      )
      setGroups((prev) =>
        prev.map((g) =>
          g.id === groupId
            ? {
                ...g,
                skills: [
                  ...(g.skills || []),
                  {
                    id: created.id,
                    groupId: created.group_id,
                    name: created.name,
                    percent: created.percent,
                    sortOrder: created.sort_order,
                  },
                ],
              }
            : g
        )
      )
      setNewSkillByGroup((prev) => ({ ...prev, [groupId]: { name: '', percent: 70 } }))
      notify('เพิ่มทักษะแล้ว')
      onSaved()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setBusyKey(null)
    }
  }

  const handleUpdateSkill = async (groupId, skill) => {
    setBusyKey(`save-skill-${skill.id}`)
    try {
      await trackBusy(() =>
        apiRequest('skills', 'PATCH', {
          id: skill.id,
          name: skill.name,
          percent: Math.min(100, Math.max(0, Number(skill.percent) || 0)),
        })
      )
      notify(`อัปเดต ${skill.name} แล้ว`)
      onSaved()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setBusyKey(null)
    }
  }

  const handleDeleteSkill = async (groupId, skillId) => {
    setBusyKey(`del-skill-${skillId}`)
    try {
      await trackBusy(() => apiRequest('skills', 'DELETE', null, skillId))
      setGroups((prev) =>
        prev.map((g) =>
          g.id === groupId ? { ...g, skills: (g.skills || []).filter((s) => s.id !== skillId) } : g
        )
      )
      notify('ลบทักษะแล้ว')
      onSaved()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setBusyKey(null)
    }
  }

  return (
    <div className="space-y-5">
      {/* Add New Skill Group */}
      <form
        onSubmit={handleAddGroup}
        className="bg-surface-panel border border-outline rounded-[8px] p-4 flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
      >
        <div className="flex-1">
          <label className={labelCls}>เพิ่มหมวดหมู่ทักษะใหม่</label>
          <input
            className={inputCls}
            value={newGroup.title}
            onChange={(e) => setNewGroup({ ...newGroup, title: e.target.value })}
            placeholder="เช่น DevOps, Cloud, Mobile"
            required
          />
        </div>
        <div className="sm:w-48">
          <label className={labelCls}>ไอคอน</label>
          <select
            className={inputCls}
            value={newGroup.iconKey}
            onChange={(e) => setNewGroup({ ...newGroup, iconKey: e.target.value })}
          >
            {ICON_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={busy}
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-[6px] bg-slate-cta hover:bg-primary disabled:opacity-60 text-on-primary text-xs font-medium cursor-pointer shrink-0"
        >
          {busy ? <Spinner size="xs" /> : <MdAdd className="text-[15px]" />}
          <span>{busy ? 'กำลังเพิ่ม...' : 'เพิ่มหมวดหมู่'}</span>
        </button>
      </form>

      {/* Skill Groups Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {groups.map((group) => {
          const draft = newSkillByGroup[group.id] || { name: '', percent: 70 }
          const isDeletingGroup = busyKey === `del-group-${group.id}`
          const isAddingSkill = busyKey === `add-skill-${group.id}`
          return (
            <div
              key={group.id}
              className={`bg-surface-panel border border-outline rounded-[8px] p-4 space-y-3 transition-opacity ${
                isDeletingGroup ? 'opacity-60 pointer-events-none' : ''
              }`}
            >
              <div className="flex items-center justify-between pb-2.5 border-b border-outline">
                <h3 className="font-mono text-xs font-semibold uppercase tracking-wider text-on-surface">
                  {group.title}
                </h3>
                <button
                  type="button"
                  disabled={isDeletingGroup}
                  onClick={() => handleDeleteGroup(group.id)}
                  className="inline-flex items-center gap-1 text-xs text-red-600 hover:underline cursor-pointer"
                >
                  {isDeletingGroup && <Spinner size="xs" />}
                  <span>{isDeletingGroup ? 'กำลังลบ...' : 'ลบหมวด'}</span>
                </button>
              </div>

              <div className="space-y-2">
                {(group.skills || []).map((skill) => {
                  const isSavingSkill = busyKey === `save-skill-${skill.id}`
                  const isDeletingSkill = busyKey === `del-skill-${skill.id}`
                  return (
                    <div
                      key={skill.id}
                      className={`flex items-center gap-2 transition-opacity ${
                        isDeletingSkill ? 'opacity-50 pointer-events-none' : ''
                      }`}
                    >
                      <input
                        className="flex-1 min-w-0 px-2.5 py-1.5 bg-surface border border-outline rounded-[6px] text-xs text-on-surface"
                        value={skill.name}
                        onChange={(e) =>
                          setGroups((prev) =>
                            prev.map((g) =>
                              g.id === group.id
                                ? {
                                    ...g,
                                    skills: g.skills.map((s) =>
                                      s.id === skill.id ? { ...s, name: e.target.value } : s
                                    ),
                                  }
                                : g
                            )
                          )
                        }
                      />
                      <input
                        type="number"
                        min={0}
                        max={100}
                        className="w-16 px-2 py-1.5 bg-surface border border-outline rounded-[6px] text-xs font-mono text-on-surface text-right tabular-nums"
                        value={skill.percent}
                        onChange={(e) =>
                          setGroups((prev) =>
                            prev.map((g) =>
                              g.id === group.id
                                ? {
                                    ...g,
                                    skills: g.skills.map((s) =>
                                      s.id === skill.id ? { ...s, percent: e.target.value } : s
                                    ),
                                  }
                                : g
                            )
                          )
                        }
                      />
                      <span className="font-mono text-[11px] text-on-surface-muted">%</span>
                      <button
                        type="button"
                        disabled={isSavingSkill || isDeletingSkill}
                        onClick={() => handleUpdateSkill(group.id, skill)}
                        title="บันทึก"
                        className="p-1.5 rounded-[6px] border border-outline-strong text-on-surface hover:border-primary hover:text-primary disabled:opacity-50 cursor-pointer"
                      >
                        {isSavingSkill ? <Spinner size="xs" /> : <MdSave className="text-[14px]" />}
                      </button>
                      <button
                        type="button"
                        disabled={isSavingSkill || isDeletingSkill}
                        onClick={() => handleDeleteSkill(group.id, skill.id)}
                        title="ลบ"
                        className="p-1.5 rounded-[6px] border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-50 cursor-pointer"
                      >
                        {isDeletingSkill ? <Spinner size="xs" /> : <MdDeleteOutline className="text-[14px]" />}
                      </button>
                    </div>
                  )
                })}
              </div>

              {/* Add skill inline */}
              <div className="pt-2.5 border-t border-outline flex items-center gap-2">
                <input
                  className="flex-1 min-w-0 px-2.5 py-1.5 bg-surface border border-outline rounded-[6px] text-xs text-on-surface"
                  placeholder="ชื่อทักษะใหม่..."
                  disabled={isAddingSkill}
                  value={draft.name}
                  onChange={(e) =>
                    setNewSkillByGroup((prev) => ({
                      ...prev,
                      [group.id]: { ...draft, name: e.target.value },
                    }))
                  }
                />
                <input
                  type="number"
                  min={0}
                  max={100}
                  disabled={isAddingSkill}
                  className="w-16 px-2 py-1.5 bg-surface border border-outline rounded-[6px] text-xs font-mono text-right"
                  value={draft.percent}
                  onChange={(e) =>
                    setNewSkillByGroup((prev) => ({
                      ...prev,
                      [group.id]: { ...draft, percent: e.target.value },
                    }))
                  }
                />
                <button
                  type="button"
                  disabled={isAddingSkill}
                  onClick={() => handleAddSkill(group.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] bg-slate-cta hover:bg-primary disabled:opacity-60 text-on-primary text-xs font-medium cursor-pointer shrink-0"
                >
                  {isAddingSkill ? <Spinner size="xs" /> : <MdAdd className="text-[14px]" />}
                  <span>{isAddingSkill ? 'เพิ่ม...' : 'เพิ่ม'}</span>
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ============================================================================
 * 4. PROJECTS EDITOR
 * ========================================================================== */
const EMPTY_PROJECT = {
  title: '',
  descriptionTh: '',
  descriptionEn: '',
  courseTh: '',
  courseEn: '',
  imageUrl: '',
  images: [],
  links: [],
  status: 'success',
  hostingTag: '',
  sortOrder: 0,
  isVisible: true,
}

function ProjectsEditor({ items, setItems, notify, trackBusy, onSaved }) {
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState(null)

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const cleanImages = (editing.images || []).filter(Boolean)
      const cleanLinks = (editing.links || []).filter((l) => l.url?.trim())
      const payload = {
        title: editing.title,
        description_th: editing.descriptionTh,
        description_en: editing.descriptionEn,
        course_th: editing.courseTh,
        course_en: editing.courseEn,
        image_url: editing.imageUrl,
        images: cleanImages,
        links: cleanLinks,
        status: editing.status || 'success',
        hosting_tag: editing.hostingTag || '',
        sort_order: Number(editing.sortOrder) || 0,
        is_visible: editing.isVisible,
      }

      const mapRow = (r) => ({
        id: r.id,
        title: r.title,
        descriptionTh: r.description_th,
        descriptionEn: r.description_en,
        courseTh: r.course_th,
        courseEn: r.course_en,
        imageUrl: r.image_url,
        images: Array.isArray(r.images) ? r.images : [],
        links: Array.isArray(r.links) ? r.links : [],
        status: r.status,
        hostingTag: r.hosting_tag,
        sortOrder: r.sort_order,
        isVisible: r.is_visible,
      })

      if (editing.id) {
        const updated = await trackBusy(() => apiRequest('projects', 'PATCH', { id: editing.id, ...payload }))
        setItems((prev) =>
          prev.map((x) => (x.id === editing.id ? mapRow(updated) : x)).sort((a, b) => a.sortOrder - b.sortOrder)
        )
        notify('อัปเดตโปรเจกต์เรียบร้อยแล้ว')
      } else {
        const created = await trackBusy(() => apiRequest('projects', 'POST', payload))
        setItems((prev) => [...prev, mapRow(created)].sort((a, b) => a.sortOrder - b.sortOrder))
        notify('เพิ่มโปรเจกต์ใหม่เรียบร้อยแล้ว')
      }
      setEditing(null)
      onSaved()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('ยืนยันการลบโปรเจกต์นี้?')) return
    setBusyId(`del-${id}`)
    try {
      await trackBusy(() => apiRequest('projects', 'DELETE', null, id))
      setItems((prev) => prev.filter((x) => x.id !== id))
      notify('ลบโปรเจกต์แล้ว')
      onSaved()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  const toggleVisible = async (item) => {
    setBusyId(`vis-${item.id}`)
    try {
      await trackBusy(() => apiRequest('projects', 'PATCH', { id: item.id, is_visible: !item.isVisible }))
      setItems((prev) => prev.map((x) => (x.id === item.id ? { ...x, isVisible: !x.isVisible } : x)))
      onSaved()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] text-on-surface-muted uppercase">
          {items.length} โปรเจกต์
        </span>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_PROJECT, sortOrder: items.length + 1 })}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-slate-cta hover:bg-primary text-on-primary text-xs font-medium cursor-pointer"
        >
          <MdAdd className="text-[15px]" />
          <span>เพิ่มโปรเจกต์</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-surface-panel border border-primary/40 rounded-[8px] p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between pb-2 border-b border-outline">
            <h3 className="font-display text-sm font-semibold text-on-surface">
              {editing.id ? `แก้ไข: ${editing.title}` : 'เพิ่มโปรเจกต์ใหม่'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
              <MdClose className="text-[18px]" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className={labelCls}>ชื่อโปรเจกต์</label>
              <input
                className={inputCls}
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                required
              />
            </div>
            <div>
              <label className={labelCls}>รายวิชา / หมวดหมู่ (TH)</label>
              <input
                className={inputCls}
                value={editing.courseTh}
                onChange={(e) => setEditing({ ...editing, courseTh: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Course / Category (EN)</label>
              <input
                className={inputCls}
                value={editing.courseEn}
                onChange={(e) => setEditing({ ...editing, courseEn: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>รายละเอียด (TH)</label>
              <textarea
                rows={4}
                className={inputCls}
                value={editing.descriptionTh}
                onChange={(e) => setEditing({ ...editing, descriptionTh: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Description (EN)</label>
              <textarea
                rows={4}
                className={inputCls}
                value={editing.descriptionEn}
                onChange={(e) => setEditing({ ...editing, descriptionEn: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>สถานะ</label>
              <select
                className={inputCls}
                value={editing.status}
                onChange={(e) => setEditing({ ...editing, status: e.target.value })}
              >
                <option value="success">เสร็จสมบูรณ์ (Completed)</option>
                <option value="in-progress">กำลังดำเนินการ (In Progress)</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Hosting Tag (ถ้ามี)</label>
              <input
                className={inputCls}
                value={editing.hostingTag}
                onChange={(e) => setEditing({ ...editing, hostingTag: e.target.value })}
                placeholder="เช่น Host on Render Free Tier"
              />
            </div>
          </div>

          <ImageUploader
            label="รูปปกโปรเจกต์ (Cover Image)"
            value={editing.imageUrl}
            onChange={(url) => setEditing({ ...editing, imageUrl: url })}
            folder="projects"
          />

          {/* Gallery Images */}
          <div className="space-y-2">
            <label className={labelCls}>รูปภาพแกลเลอรีใน Modal ({(editing.images || []).length} รูป)</label>
            <div className="space-y-2">
              {(editing.images || []).map((imgUrl, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <input
                    className={inputCls}
                    value={imgUrl}
                    onChange={(e) => {
                      const next = [...editing.images]
                      next[idx] = e.target.value
                      setEditing({ ...editing, images: next })
                    }}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setEditing({
                        ...editing,
                        images: editing.images.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2 rounded-[6px] border border-red-200 text-red-600 cursor-pointer"
                  >
                    <MdDeleteOutline className="text-[14px]" />
                  </button>
                </div>
              ))}
              <ImageUploader
                value=""
                onChange={(url) => {
                  if (url) setEditing({ ...editing, images: [...(editing.images || []), url] })
                }}
                folder="projects"
                placeholder="วาง URL หรืออัปโหลดเพื่อเพิ่มรูปเข้าแกลเลอรี"
              />
            </div>
          </div>

          {/* Links */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className={labelCls}>ลิงก์ภายนอก (GitHub / Figma / Live)</label>
              <button
                type="button"
                onClick={() =>
                  setEditing({
                    ...editing,
                    links: [
                      ...(editing.links || []),
                      { url: '', labelTh: 'ดูผลงานจริง', labelEn: 'View Live', type: 'live' },
                    ],
                  })
                }
                className="text-xs font-medium text-primary hover:underline cursor-pointer"
              >
                + เพิ่มลิงก์
              </button>
            </div>
            {(editing.links || []).map((lnk, idx) => (
              <div key={idx} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                <select
                  className={`${inputCls} sm:col-span-2`}
                  value={lnk.type || 'live'}
                  onChange={(e) => {
                    const next = [...editing.links]
                    next[idx] = { ...lnk, type: e.target.value }
                    setEditing({ ...editing, links: next })
                  }}
                >
                  <option value="live">Live</option>
                  <option value="github">GitHub</option>
                  <option value="figma">Figma</option>
                </select>
                <input
                  className={`${inputCls} sm:col-span-3`}
                  placeholder="ชื่อปุ่ม (TH)"
                  value={lnk.labelTh || ''}
                  onChange={(e) => {
                    const next = [...editing.links]
                    next[idx] = { ...lnk, labelTh: e.target.value }
                    setEditing({ ...editing, links: next })
                  }}
                />
                <input
                  className={`${inputCls} sm:col-span-2`}
                  placeholder="Label (EN)"
                  value={lnk.labelEn || ''}
                  onChange={(e) => {
                    const next = [...editing.links]
                    next[idx] = { ...lnk, labelEn: e.target.value }
                    setEditing({ ...editing, links: next })
                  }}
                />
                <input
                  className={`${inputCls} sm:col-span-4`}
                  placeholder="https://..."
                  value={lnk.url || ''}
                  onChange={(e) => {
                    const next = [...editing.links]
                    next[idx] = { ...lnk, url: e.target.value }
                    setEditing({ ...editing, links: next })
                  }}
                />
                <button
                  type="button"
                  onClick={() =>
                    setEditing({
                      ...editing,
                      links: editing.links.filter((_, i) => i !== idx),
                    })
                  }
                  className="sm:col-span-1 p-2 rounded-[6px] border border-red-200 text-red-600 flex justify-center cursor-pointer"
                >
                  <MdDeleteOutline className="text-[14px]" />
                </button>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-3.5 items-end">
            <div>
              <label className={labelCls}>ลำดับการแสดงผล</label>
              <input
                type="number"
                className={inputCls}
                value={editing.sortOrder}
                onChange={(e) => setEditing({ ...editing, sortOrder: e.target.value })}
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-on-surface pb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isVisible}
                onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
              />
              <span>แสดงบนหน้าเว็บหลัก</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-outline">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-3 py-1.5 rounded-[6px] border border-outline-strong text-xs cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[6px] bg-slate-cta hover:bg-primary disabled:opacity-60 text-on-primary text-xs font-medium cursor-pointer"
            >
              {saving ? <Spinner size="xs" /> : <MdSave className="text-[15px]" />}
              <span>{saving ? 'กำลังบันทึก...' : 'บันทึกโปรเจกต์'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {items.map((item) => {
          const isDeleting = busyId === `del-${item.id}`
          const isToggling = busyId === `vis-${item.id}`
          const isRowBusy = isDeleting || isToggling
          return (
            <div
              key={item.id}
              className={`bg-surface-panel border border-outline rounded-[8px] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-opacity ${
                isDeleting ? 'opacity-60 pointer-events-none' : ''
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {item.imageUrl && (
                  <div className="w-14 h-10 rounded-[4px] border border-outline bg-surface-subtle overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-[4px] bg-surface border border-outline text-on-surface-muted">
                      #{item.sortOrder}
                    </span>
                    <h3 className="font-display text-sm font-semibold text-on-surface truncate">
                      {item.title}
                    </h3>
                    {item.hostingTag && (
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded-[4px] bg-accent-subtle text-primary">
                        {item.hostingTag}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-on-surface-muted truncate mt-0.5">{item.courseTh}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={isRowBusy}
                  onClick={() => toggleVisible(item)}
                  title={item.isVisible ? 'ซ่อน' : 'แสดง'}
                  className="p-1.5 rounded-[6px] border border-outline text-on-surface-muted hover:text-on-surface disabled:opacity-50 cursor-pointer"
                >
                  {isToggling ? (
                    <Spinner size="xs" />
                  ) : item.isVisible ? (
                    <MdVisibility className="text-[15px]" />
                  ) : (
                    <MdVisibilityOff className="text-[15px]" />
                  )}
                </button>
                <button
                  type="button"
                  disabled={isRowBusy}
                  onClick={() => setEditing(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-outline-strong text-xs text-on-surface hover:border-on-surface cursor-pointer"
                >
                  <MdEdit className="text-[14px]" />
                  <span>แก้ไข</span>
                </button>
                <button
                  type="button"
                  disabled={isRowBusy}
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-red-200 text-xs text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  {isDeleting ? <Spinner size="xs" /> : <MdDeleteOutline className="text-[14px]" />}
                  <span>{isDeleting ? 'กำลังลบ...' : 'ลบ'}</span>
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ============================================================================
 * 5. PERSONAL PROJECTS EDITOR (SUPPORTS MULTIPLE)
 * ========================================================================== */
const EMPTY_PERSONAL = {
  title: '',
  taglineTh: '',
  taglineEn: '',
  badgeTh: 'โปรเจกต์ส่วนตัว Full-Stack',
  badgeEn: 'Personal Full-Stack Project',
  descriptionTh: '',
  descriptionEn: '',
  imageUrl: '',
  projectUrl: '',
  hostingBadge: '',
  techStackText: '',
  highlightsThText: '',
  highlightsEnText: '',
  sortOrder: 0,
  isVisible: true,
}

function PersonalProjectsEditor({ items, setItems, notify, trackBusy, onSaved }) {
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState(null)

  const openEdit = (item) => {
    setEditing({
      ...item,
      techStackText: (item.techStack || []).join(', '),
      highlightsThText: (item.highlightsTh || []).join('\n'),
      highlightsEnText: (item.highlightsEn || []).join('\n'),
    })
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        title: editing.title,
        tagline_th: editing.taglineTh,
        tagline_en: editing.taglineEn,
        badge_th: editing.badgeTh,
        badge_en: editing.badgeEn,
        description_th: editing.descriptionTh,
        description_en: editing.descriptionEn,
        image_url: editing.imageUrl,
        project_url: editing.projectUrl,
        hosting_badge: editing.hostingBadge,
        tech_stack: editing.techStackText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        highlights_th: editing.highlightsThText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        highlights_en: editing.highlightsEnText
          .split('\n')
          .map((s) => s.trim())
          .filter(Boolean),
        sort_order: Number(editing.sortOrder) || 0,
        is_visible: editing.isVisible,
      }

      const mapRow = (r) => ({
        id: r.id,
        title: r.title,
        taglineTh: r.tagline_th,
        taglineEn: r.tagline_en,
        badgeTh: r.badge_th,
        badgeEn: r.badge_en,
        descriptionTh: r.description_th,
        descriptionEn: r.description_en,
        imageUrl: r.image_url,
        projectUrl: r.project_url,
        hostingBadge: r.hosting_badge,
        techStack: Array.isArray(r.tech_stack) ? r.tech_stack : [],
        highlightsTh: Array.isArray(r.highlights_th) ? r.highlights_th : [],
        highlightsEn: Array.isArray(r.highlights_en) ? r.highlights_en : [],
        sortOrder: r.sort_order,
        isVisible: r.is_visible,
      })

      if (editing.id) {
        const updated = await trackBusy(() =>
          apiRequest('personal_projects', 'PATCH', { id: editing.id, ...payload })
        )
        setItems((prev) =>
          prev.map((x) => (x.id === editing.id ? mapRow(updated) : x)).sort((a, b) => a.sortOrder - b.sortOrder)
        )
        notify('อัปเดตโปรเจกต์ส่วนตัวแล้ว')
      } else {
        const created = await trackBusy(() => apiRequest('personal_projects', 'POST', payload))
        setItems((prev) => [...prev, mapRow(created)].sort((a, b) => a.sortOrder - b.sortOrder))
        notify('เพิ่มโปรเจกต์ส่วนตัวใหม่แล้ว')
      }
      setEditing(null)
      onSaved()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('ยืนยันการลบโปรเจกต์ส่วนตัวนี้?')) return
    setBusyId(id)
    try {
      await trackBusy(() => apiRequest('personal_projects', 'DELETE', null, id))
      setItems((prev) => prev.filter((x) => x.id !== id))
      notify('ลบโปรเจกต์ส่วนตัวแล้ว')
      onSaved()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] text-on-surface-muted uppercase">
          {items.length} โปรเจกต์ส่วนตัว (รองรับหลายชิ้น)
        </span>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_PERSONAL, sortOrder: items.length + 1 })}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-slate-cta hover:bg-primary text-on-primary text-xs font-medium cursor-pointer"
        >
          <MdAdd className="text-[15px]" />
          <span>เพิ่มโปรเจกต์ส่วนตัว</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-surface-panel border border-primary/40 rounded-[8px] p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between pb-2 border-b border-outline">
            <h3 className="font-display text-sm font-semibold text-on-surface">
              {editing.id ? `แก้ไข: ${editing.title}` : 'เพิ่มโปรเจกต์ส่วนตัวใหม่'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
              <MdClose className="text-[18px]" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className={labelCls}>ชื่อโปรเจกต์</label>
              <input
                className={inputCls}
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                required
              />
            </div>
            <div>
              <label className={labelCls}>คำโปรยสั้น (Tagline TH)</label>
              <input
                className={inputCls}
                value={editing.taglineTh}
                onChange={(e) => setEditing({ ...editing, taglineTh: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Tagline (EN)</label>
              <input
                className={inputCls}
                value={editing.taglineEn}
                onChange={(e) => setEditing({ ...editing, taglineEn: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>ลิงก์เว็บไซต์จริง (Live URL)</label>
              <input
                type="url"
                className={inputCls}
                value={editing.projectUrl}
                onChange={(e) => setEditing({ ...editing, projectUrl: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Hosting Badge</label>
              <input
                className={inputCls}
                value={editing.hostingBadge}
                onChange={(e) => setEditing({ ...editing, hostingBadge: e.target.value })}
                placeholder="เช่น Backend: Hosted on Render"
              />
            </div>
            <div>
              <label className={labelCls}>คำอธิบาย (TH)</label>
              <textarea
                rows={4}
                className={inputCls}
                value={editing.descriptionTh}
                onChange={(e) => setEditing({ ...editing, descriptionTh: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Description (EN)</label>
              <textarea
                rows={4}
                className={inputCls}
                value={editing.descriptionEn}
                onChange={(e) => setEditing({ ...editing, descriptionEn: e.target.value })}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Tech Stack (คั่นด้วยเครื่องหมายจุลภาค ,)</label>
              <input
                className={inputCls}
                value={editing.techStackText}
                onChange={(e) => setEditing({ ...editing, techStackText: e.target.value })}
                placeholder="React, Vite, Node.js, PostgreSQL, Render"
              />
            </div>
            <div>
              <label className={labelCls}>จุดเด่น TH (ขึ้นบรรทัดใหม่ = 1 ข้อ)</label>
              <textarea
                rows={5}
                className={inputCls}
                value={editing.highlightsThText}
                onChange={(e) => setEditing({ ...editing, highlightsThText: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Highlights EN (1 line per bullet)</label>
              <textarea
                rows={5}
                className={inputCls}
                value={editing.highlightsEnText}
                onChange={(e) => setEditing({ ...editing, highlightsEnText: e.target.value })}
              />
            </div>
          </div>

          <ImageUploader
            label="ภาพหน้าจอโปรเจกต์ (Screenshot)"
            value={editing.imageUrl}
            onChange={(url) => setEditing({ ...editing, imageUrl: url })}
            folder="personal"
          />

          <div className="grid grid-cols-2 gap-3.5 items-end">
            <div>
              <label className={labelCls}>ลำดับการแสดงผล</label>
              <input
                type="number"
                className={inputCls}
                value={editing.sortOrder}
                onChange={(e) => setEditing({ ...editing, sortOrder: e.target.value })}
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs text-on-surface pb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={editing.isVisible}
                onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
              />
              <span>แสดงบนหน้าเว็บหลัก</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-outline">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-3 py-1.5 rounded-[6px] border border-outline-strong text-xs cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[6px] bg-slate-cta hover:bg-primary disabled:opacity-60 text-on-primary text-xs font-medium cursor-pointer"
            >
              {saving ? <Spinner size="xs" /> : <MdSave className="text-[15px]" />}
              <span>{saving ? 'กำลังบันทึก...' : 'บันทึกโปรเจกต์ส่วนตัว'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {items.map((item) => {
          const isRowBusy = busyId === item.id
          return (
            <div
              key={item.id}
              className={`bg-surface-panel border border-outline rounded-[8px] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-opacity ${
                isRowBusy ? 'opacity-60 pointer-events-none' : ''
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {item.imageUrl && (
                  <div className="w-16 h-10 rounded-[4px] border border-outline bg-obsidian-surface overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.imageUrl} alt={item.title} className="w-full h-full object-cover" />
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-semibold text-on-surface truncate">
                    {item.title}
                  </h3>
                  <p className="text-xs text-on-surface-muted truncate">{item.taglineTh}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={isRowBusy}
                  onClick={() => openEdit(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-outline-strong text-xs text-on-surface hover:border-on-surface cursor-pointer"
                >
                  <MdEdit className="text-[14px]" />
                  <span>แก้ไข</span>
                </button>
                <button
                  type="button"
                  disabled={isRowBusy}
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-red-200 text-xs text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  {isRowBusy ? <Spinner size="xs" /> : <MdDeleteOutline className="text-[14px]" />}
                  <span>{isRowBusy ? 'กำลังลบ...' : 'ลบ'}</span>
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

/* ============================================================================
 * 6. INTERNSHIPS EDITOR
 * ========================================================================== */
const EMPTY_INTERN = {
  companyTh: '',
  companyEn: '',
  roleTh: '',
  roleEn: '',
  startDateTh: '',
  endDateTh: '',
  startDateEn: '',
  endDateEn: '',
  descriptionTh: '',
  descriptionEn: '',
  logoUrl: '',
  sortOrder: 0,
  isVisible: true,
}

function InternshipsEditor({ items, setItems, notify, trackBusy, onSaved }) {
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)
  const [busyId, setBusyId] = useState(null)

  const handleSave = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      const payload = {
        company_th: editing.companyTh,
        company_en: editing.companyEn,
        role_th: editing.roleTh,
        role_en: editing.roleEn,
        start_date_th: editing.startDateTh,
        end_date_th: editing.endDateTh,
        start_date_en: editing.startDateEn,
        end_date_en: editing.endDateEn,
        description_th: editing.descriptionTh,
        description_en: editing.descriptionEn,
        logo_url: editing.logoUrl,
        sort_order: Number(editing.sortOrder) || 0,
        is_visible: editing.isVisible,
      }

      const mapRow = (r) => ({
        id: r.id,
        companyTh: r.company_th,
        companyEn: r.company_en,
        roleTh: r.role_th,
        roleEn: r.role_en,
        startDateTh: r.start_date_th,
        endDateTh: r.end_date_th,
        startDateEn: r.start_date_en,
        endDateEn: r.end_date_en,
        descriptionTh: r.description_th,
        descriptionEn: r.description_en,
        logoUrl: r.logo_url,
        sortOrder: r.sort_order,
        isVisible: r.is_visible,
      })

      if (editing.id) {
        const updated = await trackBusy(() => apiRequest('internships', 'PATCH', { id: editing.id, ...payload }))
        setItems((prev) =>
          prev.map((x) => (x.id === editing.id ? mapRow(updated) : x)).sort((a, b) => a.sortOrder - b.sortOrder)
        )
        notify('อัปเดตประวัติการฝึกงานแล้ว')
      } else {
        const created = await trackBusy(() => apiRequest('internships', 'POST', payload))
        setItems((prev) => [...prev, mapRow(created)].sort((a, b) => a.sortOrder - b.sortOrder))
        notify('เพิ่มประวัติการฝึกงานใหม่แล้ว')
      }
      setEditing(null)
      onSaved()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    if (!confirm('ยืนยันการลบประวัติการฝึกงานนี้?')) return
    setBusyId(id)
    try {
      await trackBusy(() => apiRequest('internships', 'DELETE', null, id))
      setItems((prev) => prev.filter((x) => x.id !== id))
      notify('ลบรายการแล้ว')
      onSaved()
    } catch (err) {
      notify(err.message, 'error')
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="font-mono text-[11px] text-on-surface-muted uppercase">
          {items.length} รายการ
        </span>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_INTERN, sortOrder: items.length + 1 })}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] bg-slate-cta hover:bg-primary text-on-primary text-xs font-medium cursor-pointer"
        >
          <MdAdd className="text-[15px]" />
          <span>เพิ่มการฝึกงาน</span>
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-surface-panel border border-primary/40 rounded-[8px] p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between pb-2 border-b border-outline">
            <h3 className="font-display text-sm font-semibold text-on-surface">
              {editing.id ? `แก้ไข: ${editing.companyTh}` : 'เพิ่มประวัติการฝึกงานใหม่'}
            </h3>
            <button type="button" onClick={() => setEditing(null)} className="cursor-pointer">
              <MdClose className="text-[18px]" />
            </button>
          </div>

          <ImageUploader
            label="โลโก้บริษัท (Company Logo)"
            value={editing.logoUrl}
            onChange={(url) => setEditing({ ...editing, logoUrl: url })}
            folder="internships"
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={labelCls}>ชื่อบริษัท (TH)</label>
              <input
                className={inputCls}
                value={editing.companyTh}
                onChange={(e) => setEditing({ ...editing, companyTh: e.target.value })}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Company Name (EN)</label>
              <input
                className={inputCls}
                value={editing.companyEn}
                onChange={(e) => setEditing({ ...editing, companyEn: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>ตำแหน่ง (TH)</label>
              <input
                className={inputCls}
                value={editing.roleTh}
                onChange={(e) => setEditing({ ...editing, roleTh: e.target.value })}
                required
              />
            </div>
            <div>
              <label className={labelCls}>Role (EN)</label>
              <input
                className={inputCls}
                value={editing.roleEn}
                onChange={(e) => setEditing({ ...editing, roleEn: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>วันเริ่ม (TH)</label>
              <input
                className={inputCls}
                value={editing.startDateTh}
                onChange={(e) => setEditing({ ...editing, startDateTh: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>วันสิ้นสุด (TH)</label>
              <input
                className={inputCls}
                value={editing.endDateTh}
                onChange={(e) => setEditing({ ...editing, endDateTh: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Start Date (EN)</label>
              <input
                className={inputCls}
                value={editing.startDateEn}
                onChange={(e) => setEditing({ ...editing, startDateEn: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>End Date (EN)</label>
              <input
                className={inputCls}
                value={editing.endDateEn}
                onChange={(e) => setEditing({ ...editing, endDateEn: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>หน้าที่รับผิดชอบ TH (ขึ้นบรรทัดใหม่ = 1 ข้อ)</label>
              <textarea
                rows={5}
                className={inputCls}
                value={editing.descriptionTh}
                onChange={(e) => setEditing({ ...editing, descriptionTh: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>Responsibilities EN (1 line per bullet)</label>
              <textarea
                rows={5}
                className={inputCls}
                value={editing.descriptionEn}
                onChange={(e) => setEditing({ ...editing, descriptionEn: e.target.value })}
              />
            </div>
            <div>
              <label className={labelCls}>ลำดับการแสดงผล</label>
              <input
                type="number"
                className={inputCls}
                value={editing.sortOrder}
                onChange={(e) => setEditing({ ...editing, sortOrder: e.target.value })}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs text-on-surface cursor-pointer">
                <input
                  type="checkbox"
                  checked={editing.isVisible}
                  onChange={(e) => setEditing({ ...editing, isVisible: e.target.checked })}
                />
                <span>แสดงบนหน้าเว็บหลัก</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-outline">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="px-3 py-1.5 rounded-[6px] border border-outline-strong text-xs cursor-pointer"
            >
              ยกเลิก
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-[6px] bg-slate-cta hover:bg-primary disabled:opacity-60 text-on-primary text-xs font-medium cursor-pointer"
            >
              {saving ? <Spinner size="xs" /> : <MdSave className="text-[15px]" />}
              <span>{saving ? 'กำลังบันทึก...' : 'บันทึก'}</span>
            </button>
          </div>
        </form>
      )}

      <div className="space-y-2.5">
        {items.map((item) => {
          const isRowBusy = busyId === item.id
          return (
            <div
              key={item.id}
              className={`bg-surface-panel border border-outline rounded-[8px] p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-opacity ${
                isRowBusy ? 'opacity-60 pointer-events-none' : ''
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                {item.logoUrl && (
                  <div className="w-10 h-10 rounded-[6px] border border-outline bg-surface-subtle overflow-hidden shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={item.logoUrl} alt={item.companyTh} className="w-full h-full object-contain p-0.5" />
                  </div>
                )}
                <div className="min-w-0">
                  <h3 className="font-display text-sm font-semibold text-on-surface truncate">
                    {item.companyTh}
                  </h3>
                  <p className="text-xs text-on-surface-muted truncate">
                    {item.roleTh} • {item.startDateTh} – {item.endDateTh}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  disabled={isRowBusy}
                  onClick={() => setEditing(item)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-outline-strong text-xs text-on-surface hover:border-on-surface cursor-pointer"
                >
                  <MdEdit className="text-[14px]" />
                  <span>แก้ไข</span>
                </button>
                <button
                  type="button"
                  disabled={isRowBusy}
                  onClick={() => handleDelete(item.id)}
                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-[6px] border border-red-200 text-xs text-red-600 hover:bg-red-50 cursor-pointer"
                >
                  {isRowBusy ? <Spinner size="xs" /> : <MdDeleteOutline className="text-[14px]" />}
                  <span>{isRowBusy ? 'กำลังลบ...' : 'ลบ'}</span>
                </button>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
