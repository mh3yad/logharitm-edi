# Quiz feature – setup

1. **Copy files** into the project, keeping the same paths (`public/logo.jpg` too).
2. **Prisma**: open `prisma/quiz-models.prisma`, replace the old `QuizAttempt` model with the new models,
   add the 3 relation lines to `User` and `Lesson`, then:
   `npx prisma migrate dev -n quiz_assignments`   (old test attempts are dropped)
3. **Admin nav**: add `<Link href="/dashboard/quizzes">Exams</Link>` to `AdminNav.tsx`.
   **Lessons page** (`courses/[id]/lessons`): inside each lesson row render
   `<LessonExams lessonId={lesson.id} />` (from `dashboard/components/LessonExams`), or just link to
   `/dashboard/courses/${courseId}/lessons/${lesson.id}/exams` (page included).
4. **Student lesson page**: render `<LessonExamsList studentId={user.id} lessonId={lessonId} />`.
   **Student dashboard**: render `<AssignedQuizzes studentId={user.id} />`
   (import from `src/app/student/components/AssignedQuizzes`).
5. **Check these assumptions** (one-line fixes if different):
   - `src/lib/guards.ts` imports `auth` from `../../auth` and expects `session.user.id` / `.role` ("ADMIN" | "STUDENT")
   - `@/lib/prisma` exports `prisma`; `Lesson` has `courseId`, `order`, `course`; `StudentCourse` has `studentId`, `courseId`
   - back link in `student/quizzes/[id]/page.tsx` (`/student`)
6. Test: Admin → Quizzes → New quiz → paste `sample-quiz.json` → tick a student → save.
