# الامتحانات (Exams) — خطوات التشغيل

الكود كله مضاف على مشروعك. الحاجة الوحيدة اللي لازم تعملها قبل `npm run dev`:

## 1) ولّد الـ contract وأنشئ الجداول (مرة واحدة)
`prisma/schema.prisma` اتضاف فيه 3 موديلات جديدة: `Exam` و`ExamAssignment` و`ExamAttempt`
(وسطرين relation في `User` وسطر في `Lesson`). موديل `QuizAttempt` القديم ما اتغيرش.

```bash
npm install
npx prisma contract emit      # بيحدّث prisma/schema.json و prisma/schema.d.ts
# بعدها نفس الأمر اللي استخدمته أول مرة لإنشاء/تحديث الجداول في الـ DB
```
لو أمر الـ DB ما نفعش، شغّل `prisma/exams.manual.sql` على قاعدة البيانات، وبرضه لازم `contract emit`.

## 2) جرّب
```bash
npm run test:exams   # اختبارات منطق الامتحان (من غير DB)
npm run build
npm run dev
```

## 3) الاستخدام
- **أدمن:** Exams ← New Exam ← اختار الدرس والصق JSON (نموذج: `sample-exam.json`) ← علّم الطلاب ← Save.
  أو من صفحة الدروس: كل درس تحته قايمة امتحاناته و"+ Add exam".
- **طالب:** الامتحان بيظهر في داشبورد الطالب وفي صفحة الدرس.

## تغييرات في ملفاتك القديمة (صغيرة)
AdminNav (لينك Exams) · dashboard/page (كارت Exams) · صفحة الدروس (قايمة امتحانات كل درس) ·
student/page وصفحة الدرس عند الطالب · students/[id] (نتائج الامتحانات) ·
tsconfig (استبعاد `tests`) · package.json (سكريبت `test:exams`) ·
**login/page.tsx: الطالب بقى يتحوّل لـ `/student` بدل `/students`** (الصفحة القديمة مفيهاش امتحانات).
