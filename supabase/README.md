# Supabase Database Migrations

โปรเจกต์นี้จัดการ Schema และ RLS Policies ของตาราง `public."VisitorLog"` ผ่านโฟลเดอร์ `supabase/migrations/`

## ขั้นตอนการใช้งานครั้งแรก (เชื่อมต่อกับ Supabase Project)

1. ล็อกอิน Supabase CLI:
   ```bash
   npx supabase login
   ```
2. ผูกโปรเจกต์เข้ากับ Project Ref บน Supabase (ดูได้จาก URL ของ Dashboard เช่น `https://supabase.com/dashboard/project/<PROJECT_REF>`):
   ```bash
   npx supabase link --project-ref <PROJECT_REF>
   ```
3. ตรวจสอบสถานะ Migration:
   ```bash
   npm run db:status
   ```
4. ดัน Migration ขึ้นฐานข้อมูลจริง:
   ```bash
   npm run db:migrate
   ```

## เมื่อต้องการแก้ตารางหรือเพิ่มคอลัมน์ในอนาคต

1. สร้างไฟล์ Migration ใหม่:
   ```bash
   npm run db:new add_column_name
   ```
2. เขียนคำสั่ง SQL ในไฟล์ที่ถูกสร้างขึ้นใน `supabase/migrations/`
3. รัน `npm run db:migrate` เพื่ออัปเดตฐานข้อมูลจริง
