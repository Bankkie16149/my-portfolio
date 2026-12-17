-- Migration 4: Seed initial Portfolio CMS data (idempotent — safe on existing DB)

-- 1. Profile
INSERT INTO public.portfolio_profile (
  id, name_th, name_en, bio_th, bio_en, faculty_th, faculty_en,
  phone, email, linkedin, github, avatar_url,
  caption_left_th, caption_left_en, caption_right
) VALUES (
  1,
  'นายธนกร ทิพย์วารีรัตนะ',
  'Tanakorn Tipwarreerattana',
  'โดยผมมีความสนใจทางด้านการพัฒนาด้านเว็บแอพพลิเคชั่นทางด้าน Front-end เพราะผมมีทักษะทางด้านการดีไซน์และการใช้ framework ทางด้าน front-end เป็นหลักและพร้อมเรียนรู้ framework ใหม่ๆในอนาคตครับ',
  'I am interested in Front-end web application development because I have skills in design and using Front-end frameworks, and I am ready to learn new frameworks in the future.',
  'เทคโนโลยีสารสนเทศและการสื่อสาร',
  'Faculty of ICT',
  '083-251-1456',
  'tanakorn.tip@student.mahidol.edu',
  'https://www.linkedin.com/in/tanakorn-tipwarreerattana-1a6053364',
  'https://github.com/Bankkie16149',
  '/20241009_083423_368.JPG',
  'ชั้นปีที่ 3 • D.S.T.',
  'B.SC. D.S.T.',
  'MAHIDOL ICT'
)
ON CONFLICT (id) DO NOTHING;

-- 2. Education (seed only if empty)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.portfolio_educations) THEN
    INSERT INTO public.portfolio_educations (school_th, school_en, degree_th, degree_en, years_th, years_en, sort_order)
    VALUES
      (
        'มหาวิทยาลัยมหิดล',
        'Mahidol University',
        'คณะเทคโนโลยีสารสนเทศและการสื่อสาร — สาขาวิทยาการและเทคโนโลยีดิจิทัล',
        'Faculty of ICT — D.S.T. (Digital Science and Technology)',
        '2567 – ปัจจุบัน',
        '2024 – Present',
        1
      ),
      (
        'โรงเรียนเทพศิรินทร์ นนทบุรี',
        'Debsirin Nonthaburi School',
        'แผนการเรียน ภาษาอังกฤษ – คณิตศาสตร์',
        'English - Mathematics Program',
        '2560 – 2566',
        '2017 – 2023',
        2
      );
  END IF;
END $$;

-- 3. Skills (seed only if empty)
DO $$
DECLARE
  g_frontend UUID;
  g_backend UUID;
  g_framework UUID;
  g_vcs UUID;
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.portfolio_skill_groups) THEN
    INSERT INTO public.portfolio_skill_groups (title, icon_key, sort_order)
    VALUES ('Front-end', 'desktop', 1) RETURNING id INTO g_frontend;

    INSERT INTO public.portfolio_skill_groups (title, icon_key, sort_order)
    VALUES ('Back-end', 'dns', 2) RETURNING id INTO g_backend;

    INSERT INTO public.portfolio_skill_groups (title, icon_key, sort_order)
    VALUES ('Framework', 'widgets', 3) RETURNING id INTO g_framework;

    INSERT INTO public.portfolio_skill_groups (title, icon_key, sort_order)
    VALUES ('Version Control', 'split', 4) RETURNING id INTO g_vcs;

    INSERT INTO public.portfolio_skills (group_id, name, percent, sort_order) VALUES
      (g_frontend, 'HTML', 80, 1),
      (g_frontend, 'CSS', 85, 2),
      (g_frontend, 'JavaScript', 65, 3),
      (g_backend, 'Node.js', 50, 1),
      (g_backend, 'MySQL', 75, 2),
      (g_framework, 'React.js', 80, 1),
      (g_framework, 'Vite', 70, 2),
      (g_framework, 'Tailwind', 65, 3),
      (g_vcs, 'Git', 70, 1),
      (g_vcs, 'GitHub', 70, 2);
  END IF;
END $$;

-- 4. Projects (seed only if empty)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.portfolio_projects) THEN
    INSERT INTO public.portfolio_projects (
      title, description_th, description_en, course_th, course_en,
      image_url, images, links, status, hosting_tag, sort_order
    ) VALUES
    (
      'LINE GIRL',
      'โปรเจกต์นี้จะเกี่ยวข้องกับงานภายในคลาสเรียนของผมครับ คือ การออกแบบเว็บแอปพลิเคชัน ซึ่งมีต้นแบบเป็นธุรกิจ Line Man แต่เป็นการสั่งอาหารและรับที่สาขาเท่านั้น ซึ่งผมรับผิดชอบในส่วน front-end โดยการออกแบบให้สอดคล้องกับ UX/UI ของเว็บไซต์ในต้นแบบ และเชื่อมต่อกับ back-end เพื่อให้เว็บไซต์สามารถใช้งานได้จริง สิ่งที่พิเศษของโปรเจกต์นี้คือการจัดการระบบที่ง่ายและการจัดการผู้ใช้งานอย่างเป็นระบบ มีการแยกบทบาทในแอพที่ชัดเจน รวมถึงการใช้โมเดล Agile ในการทำงานของทีมพัฒนา ดูรายละเอียดเพิ่มเติมได้ที่ลิงก์ GitHub',
      'This project is part of my coursework. It involves designing a web application modeled after the Line Man business, but specifically for ordering food and picking it up at the branch. I was responsible for the front-end, designing it in alignment with the prototype''s UX/UI and integrating it with the back-end to make it functional. A key feature of this project is its easy system management and systematic user handling, with clearly separated roles. We also utilized the Agile model in our development team''s workflow. See more details on GitHub.',
      'การพัฒนาเว็บแอปพลิเคชัน',
      'Web Application Development',
      '/ภาพถ่ายหน้าจอ 2568-11-09 เวลา 20.17.49.png',
      '["/ภาพถ่ายหน้าจอ 2568-11-09 เวลา 20.17.49.png","/figma-linegirl/Screenshot 2568-12-16 at 13.45.58.png","/figma-linegirl/Screenshot 2568-12-16 at 13.51.06.png","/figma-linegirl/Screenshot 2568-12-16 at 14.04.59.png","/figma-linegirl/Screenshot 2568-12-16 at 14.08.58.png","/figma-linegirl/Screenshot 2568-12-16 at 14.13.16.png","/figma-linegirl/Screenshot 2568-12-16 at 14.17.21.png"]'::jsonb,
      '[{"url":"https://github.com/Bankkie16149/Line-Girl","labelTh":"ดูซอร์สโค้ดบน GitHub","labelEn":"View on GitHub","type":"github"}]'::jsonb,
      'success',
      '',
      1
    ),
    (
      'Software engineering (Booking room)',
      'โปรเจ็กต์นี้เกี่ยวกับงานภายในคลาสของผมครับ คือ การทำระบบการจัดการจองห้องประชุมและห้องเรียนภายในมหาวิทยาลัย เพื่อแก้ปัญหาการจองห้องที่ซับซ้อนและลดความผิดพลาดในการจัดการตารางเวลา โดยมีการใช้ Use Case Diagram และ Data Flow Diagram (DFD Level 0-2) เพื่อจำลองการไหลของข้อมูลและการทำงานของระบบ มีการจัดทำ Structure Chart เพื่อวางโครงสร้างโมดูลการทำงาน เช่น การจอง และยังมีการออกแบบระบบให้รองรับการทำงานผ่าน Web Application และมีการเชื่อมต่อฐานข้อมูล (เช่น Google Firebase)',
      'This project is part of my coursework. It involves creating a management system for booking meeting rooms and classrooms within the university to solve complex booking issues and reduce scheduling errors. It utilizes Use Case Diagrams and Data Flow Diagrams (DFD Level 0-2) to simulate data flow and system operations. A Structure Chart was developed to outline module operations, such as reservations. The system was designed to support Web Application operations and connects to a database (e.g., Google Firebase).',
      'วิศวกรรมซอฟต์แวร์',
      'Software Engineering',
      '/Screenshot 2568-12-06 at 20.23.54.png',
      '["/Screenshot 2568-12-06 at 20.23.54.png","/figma/Screenshot 2568-12-06 at 19.47.15.png","/figma/Screenshot 2568-12-06 at 19.52.36.png","/figma/Screenshot 2568-12-06 at 20.01.50.png","/figma/Screenshot 2568-12-06 at 20.09.38.png","/figma/Screenshot 2568-12-06 at 20.14.26.png","/figma/Screenshot 2568-12-06 at 20.21.40.png"]'::jsonb,
      '[{"url":"https://www.figma.com/design/6BnLg0uEN9Jymy5dwv2y0K/library-systems?t=bcFUBj0hIgf7xvNF-0","labelTh":"ดูดีไซน์บน Figma","labelEn":"View on Figma","type":"figma"}]'::jsonb,
      'success',
      '',
      2
    ),
    (
      'Mobile application ''PetPoint''',
      'โปรเจ็กต์นี้เกี่ยวกับงานภายในคลาสของผมครับ คือ พัฒนาแอปพลิเคชันมือถือด้วย Flutter และ Dart โดยเน้นการสร้างส่วนติดต่อผู้ใช้ (UI) ตามหลัก Material Design และพัฒนาฟีเจอร์ต่างๆ เช่น แบบทดสอบ (Quiz), ข้อมูลโปรไฟล์, การบริจาค และข้อมูลศูนย์พักพิง นอกจากนี้ยังได้ออกแบบโครงสร้างฐานข้อมูล (Database Schema), ทำ Normalization และวางโครงสร้างสถาปัตยกรรมระบบ รวมถึงพัฒนาและเชื่อมต่อ REST API เพื่อรองรับระบบยืนยันตัวตนและฟังก์ชันการทำงานต่างๆ ของแอปพลิเคชัน ทั้งยังใช้ GitHub ในการจัดการซอร์สโค้ด และใช้ Jira สำหรับการบริหารจัดการโครงการและการทำงานร่วมกันภายในทีม',
      'This project is part of my coursework. It involves developing a mobile application using Flutter and Dart, focusing on creating a user interface (UI) based on Material Design principles. I developed various features such as quizzes, profile information, donation functionalities, and shelter information. Additionally, I designed the database schema, performed normalization, and structured the system architecture. I also developed and integrated REST APIs to support authentication and various app functionalities. GitHub was used for source code management, and Jira was utilized for project management and team collaboration.',
      'การพัฒนาแอปพลิเคชัน',
      'Mobile Application Development',
      '/figma-petpoint/Screenshot 2569-09-29 at 12.57.41.png',
      '["/figma-petpoint/Screenshot 2569-09-29 at 12.57.41.png","/figma-petpoint/All score.png","/figma-petpoint/Quiz.png","/figma-petpoint/Quiz Detail.png","/figma-petpoint/Take action Quiz.png","/figma-petpoint/Score after Quiz.png","/figma-petpoint/Foster.png","/figma-petpoint/Profile.png"]'::jsonb,
      '[{"url":"https://www.figma.com/design/k0dAeq8b5gQoGPCvkM7lS9/Untitled?t=2D7sK7CzG0iYDZLC-0","labelTh":"ดูดีไซน์บน Figma","labelEn":"View on Figma","type":"figma"},{"url":"https://github.com/PuthoPutho/PetPoint","labelTh":"ดูซอร์สโค้ดบน GitHub","labelEn":"View on GitHub","type":"github"}]'::jsonb,
      'success',
      '',
      3
    ),
    (
      'Aomaoi - Sugarcane Farm Accounting System',
      'โปรเจ็กต์นี้เกี่ยวกับงานภายในคลาสของผมครับ คือระบบจัดการและบัญชีฟาร์มอ้อยครบวงจร พัฒนาขึ้นเพื่อรองรับสถาปัตยกรรมการจัดการข้อมูลฟาร์มยุคใหม่ ตัวระบบประกอบด้วยระบบบันทึกงาน ฟังก์ชันลงบัญชีรายรับ-รายจ่าย และโมดูลประเมินผลงาน (Performance Evaluation) โดยมีการควบคุมสิทธิ์การเข้าถึงข้อมูลแยกตาม 3 บทบาทหลัก (Super Admin, Admin, Worker) พร้อมโครงสร้างฐานข้อมูลที่ออกแบบมาเพื่อความถูกต้องแม่นยำทางบัญชีโดยเฉพาะ โดยมีการทำ Database Migration ด้วย Liquibase, การทำ Containerization ด้วย Multi-stage Docker, และการวางระบบ Automated E2E Testing ด้วย Cypress ที่มีระบบจัดการ Lifecycle ทำความสะอาดข้อมูลทดสอบในฐานข้อมูลอัตโนมัติ ทำให้ระบบมี Reliability สูงและสามารถส่งมอบงานได้อย่างต่อเนื่อง',
      'This project is part of my coursework. An end-to-end sugarcane farm management and accounting system developed to support modern farm data management architecture. The system consists of a task logging system, income-expense accounting functions, and a performance evaluation module. It features role-based access control (RBAC) across three primary roles (Super Admin, Admin, and Worker), along with a database structure specifically designed for accounting precision. Backed by Liquibase for database migration, multi-stage Docker for containerization, and Cypress for automated E2E testing with an automated database lifecycle management system to clean up test data, the system ensures high reliability and enables continuous delivery.',
      'DevOps และการพัฒนาแอปพลิเคชันที่นำไปใช้ได้จริง',
      'DevOps and Real-world Application Development',
      '/figma-aomaoi/Dashboard 9.png',
      '["/figma-aomaoi/Dashboard 8.png","/figma-aomaoi/History.png","/figma-aomaoi/History-1.png","/figma-aomaoi/Frame 1.png","/figma-aomaoi/Frame 2.png","/figma-aomaoi/Frame 3.png","/figma-aomaoi/Frame 4.png","/figma-aomaoi/Frame 5.png","/figma-aomaoi/Frame 6.png"]'::jsonb,
      '[{"url":"https://www.figma.com/design/kDj28o0xpoZvBY1sENi6J7/aoiaoi?node-id=312-2&t=te3cOzu79iALOnps-1","labelTh":"ดูดีไซน์บน Figma","labelEn":"View on Figma","type":"figma"},{"url":"https://github.com/MUDST-2026-aomaoi/aomaoi-frontend","labelTh":"ดูซอร์สโค้ดบน GitHub สำหรับ frontend","labelEn":"View on GitHub","type":"github"},{"url":"https://github.com/MUDST-2026-aomaoi/aomaoi-backend","labelTh":"ดูซอร์สโค้ดบน GitHub สำหรับ backend","labelEn":"View on GitHub","type":"github"},{"url":"https://aomaoi-frontend.vercel.app","labelTh":"ดูผลงานจริง","labelEn":"View Live","type":"live"}]'::jsonb,
      'success',
      'Host on Render Free Tier',
      4
    );
  END IF;
END $$;

-- 5. Personal Projects (seed only if empty)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.portfolio_personal_projects) THEN
    INSERT INTO public.portfolio_personal_projects (
      title, tagline_th, tagline_en, badge_th, badge_en,
      description_th, description_en, image_url, project_url, hosting_badge,
      tech_stack, highlights_th, highlights_en, sort_order
    ) VALUES (
      'FinTrack - Personal Finance & Expense Tracker',
      'เว็บบันทึกรายรับ-รายจ่าย พร้อมการวิเคราะห์และพยากรณ์ทางการเงิน',
      'Personal Finance & Expense Tracker with Predictive Analytics',
      'โปรเจกต์ส่วนตัว Full-Stack',
      'Personal Full-Stack Project',
      'โปรเจกต์ส่วนตัวแบบ Full-stack สำหรับจัดการรายรับ-รายจ่ายและวางแผนการเงินในชีวิตประจำวัน พัฒนา Front-end ด้วย React, Vite และ Tailwind CSS รองรับการใช้งานทุกหน้าจอพร้อมติดตั้งเป็น Progressive Web App (PWA) ได้ ส่วน Back-end ใช้ Node.js, Express และ PostgreSQL (Neon) โฮสต์บน Render มาพร้อม Dashboard สรุปภาพรวม, ระบบพยากรณ์เงินออมล่วงหน้า, เครื่องคำนวณค่าโดยสารและเส้นทางรถไฟฟ้า BTS/MRT, ส่งออกรายงาน PDF พร้อมลายเซ็นและ QR Code ตรวจสอบรายการ, อีเมลสรุปรายเดือนอัตโนมัติ (Brevo + Cron), ระบบ Admin จัดการผู้ใช้ และระบบ Observability ด้วย Grafana Cloud (OpenTelemetry, Prometheus, Loki)',
      'A personal full-stack web application for daily expense tracking and financial planning. Built with React, Vite, and Tailwind CSS with full responsive support and installable Progressive Web App (PWA) capabilities, backed by Node.js, Express, and PostgreSQL (Neon) hosted on Render. Features include a real-time financial dashboard, predictive savings forecasting, a multi-line BTS/MRT transit route & fare calculator, PDF report export with live preview, handwritten signature, and QR verification, automated monthly summary emails (Brevo + Cron), an Admin management dashboard, and Grafana Cloud observability (OpenTelemetry, Prometheus, Loki).',
      '/fintrack/fintrack-dashboard.jpg',
      'https://expensetracker-tan-delta.vercel.app',
      'Backend: Hosted on Render',
      '["React","Vite","Tailwind CSS","Node.js","Express","PostgreSQL (Neon)","Grafana / OTel","Brevo API","PWA","Render"]'::jsonb,
      '["Dashboard สรุปภาพรวมยอดเงินคงเหลือ สัดส่วนค่าใช้จ่ายตามหมวดหมู่ และสร้างหมวดหมู่เองได้","ระบบพยากรณ์แนวโน้มการเงิน ประเมินประสิทธิภาพการออม และคำนวณงบใช้จ่ายรายวัน","คำนวณเส้นทาง เวลาเดินทาง และค่าโดยสารรถไฟฟ้า BTS/MRT ข้ามสาย พร้อมบันทึกรายจ่ายอัตโนมัติ","ส่งออกรายงาน PDF พร้อมหน้า Preview, ลายเซ็นดิจิทัล และ Vector QR Code สำหรับสแกนตรวจสอบรายการ","ส่งอีเมลสรุปการเงินรายเดือนอัตโนมัติผ่าน Cron Job และ Brevo API พร้อมระบบรีเซ็ตรหัสผ่าน","เครื่องคำนวณสัดส่วนค่าใช้จ่าย 60/40 โครงการไทยช่วยไทย และอัปโหลดลดขนาดสลิปผ่าน Canvas","ระบบ Admin Dashboard จัดการผู้ใช้ ธุรกรรม และการตั้งค่าระบบ พร้อมรองรับ PWA บนมือถือ","เชื่อมต่อ Grafana Cloud (OpenTelemetry, Prometheus, Loki) เพื่อติดตาม Metrics, Traces และ Logs"]'::jsonb,
      '["Real-time financial dashboard with category spending breakdown and custom dynamic categories","Predictive savings forecast, financial efficiency index, and daily spending limit","Multi-line BTS/MRT route finder, travel time & fare calculator with auto-populated expense logging","PDF report export with live preview, handwritten script signature, and scannable vector QR verification","Automated monthly financial summary emails and password reset via Cron jobs & Brevo API","Thai Chuy Thai 60/40 co-pay calculator and client-side Canvas slip image compression","Admin dashboard for user, transaction & system settings management with mobile-first PWA support","Full-stack observability with Grafana Cloud (OpenTelemetry traces, Prometheus metrics & Loki logs)"]'::jsonb,
      1
    );
  END IF;
END $$;

-- 6. Internships (seed only if empty)
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM public.portfolio_internships) THEN
    INSERT INTO public.portfolio_internships (
      company_th, company_en, role_th, role_en,
      start_date_th, end_date_th, start_date_en, end_date_en,
      description_th, description_en, logo_url, sort_order
    ) VALUES (
      'บริษัท เอ็กซ์ซี จำกัด',
      'EXZY Co., Ltd.',
      'นักศึกษาฝึกงาน IT Support',
      'IT Support Intern',
      '20 พฤษภาคม 2569',
      '31 กรกฎาคม 2569',
      'May 20, 2026',
      'July 31, 2026',
      E'สนับสนุนการติดตั้งและตั้งค่าระบบ Smart Office และ Smart Workplace เช่น ระบบ Attendance และ Co-Desk พร้อมทดสอบระบบก่อนนำไปใช้งานจริง\nร่วมปฏิบัติงาน On-site Support กับพี่เลี้ยง เพื่อช่วยติดตั้ง ตรวจสอบ และแก้ไขปัญหาเบื้องต้นของระบบและอุปกรณ์ ณ สถานที่ของลูกค้า\nพัฒนาทักษะการแก้ไขปัญหาและการทำงานร่วมกับทีม ผ่านการเรียนรู้จากสถานการณ์จริงและการปฏิบัติงานทั้งภายในและนอกสถานที่',
      E'Support the installation and configuration of Smart Office and Smart Workplace systems—such as attendance and desk-sharing (Co-Desk) systems—and conduct pre-deployment testing.\nWork alongside a mentor to provide on-site support, assisting with installation, system checks, and basic troubleshooting of systems and equipment at client sites.\nDevelop problem-solving and teamwork skills through real-world scenarios and practical experience in both on-site and off-site environments.',
      '/internship/logo exzy.jpg',
      1
    );
  END IF;
END $$;
