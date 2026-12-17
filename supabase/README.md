# Supabase Database Migrations & Admin Role Setup

โปรเจกต์นี้จัดการ Schema และ RLS Policies ผ่านโฟลเดอร์ `supabase/migrations/` โดยไม่ hardcode อีเมลแอดมินไว้ในโค้ดหรือไฟล์ SQL

## 1. ขั้นตอนการดัน Migration

1. ล็อกอิน Supabase CLI:
   ```bash
   npx supabase login
   ```
2. ผูกโปรเจกต์เข้ากับ Project Ref บน Supabase:
   ```bash
   npx supabase link --project-ref <PROJECT_REF>
   ```
3. ดัน Migration ขึ้นฐานข้อมูลจริง:
   ```bash
   npm run db:migrate
   ```

## 2. การกำหนดสิทธิ์ Admin (ทำครั้งเดียวใน Supabase SQL Editor)

ระบบ RLS ใช้ฟังก์ชัน `public.is_admin()` ที่ตรวจจาก `app_metadata.role = 'admin'` ให้รันคำสั่งนี้ใน **Supabase SQL Editor** เพื่อมอบสิทธิ์แอดมินให้บัญชีของคุณ (แล้ว Sign Out / Sign In ใหม่เพื่อให้ JWT อัปเดต):

```sql
UPDATE auth.users
SET raw_app_meta_data = COALESCE(raw_app_meta_data, '{}'::jsonb) || '{"role":"admin"}'::jsonb
WHERE email = 'your-admin-email@example.com';
```

และตั้งค่า Environment Variable `ADMIN_EMAIL` ใน `.env.local` และ **Vercel Project Settings → Environment Variables** ให้ตรงกับอีเมลแอดมินของคุณด้วย

## 3. เมื่อต้องการแก้ตารางหรือเพิ่มคอลัมน์ในอนาคต

```bash
npm run db:new add_column_name
npm run db:migrate
```
