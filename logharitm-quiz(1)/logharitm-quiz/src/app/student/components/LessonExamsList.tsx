import Link from "next/link";
import { prisma } from "@/lib/prisma";

/** Put on the student lesson page: <LessonExamsList studentId={user.id} lessonId={lessonId} />
 *  Shows only the exams of THIS lesson that were assigned to THIS student. */
export default async function LessonExamsList({
  studentId,
  lessonId,
}: {
  studentId: string;
  lessonId: string;
}) {
  const rows = await prisma.quizAssignment.findMany({
    where: { studentId, quiz: { lessonId } },
    orderBy: { assignedAt: "asc" },
    include: { quiz: true },
  });
  if (rows.length === 0) return null;
  const attempts = await prisma.quizAttempt.findMany({
    where: { studentId, quizId: { in: rows.map((r) => r.quizId) } },
  });
  const by = new Map(attempts.map((a) => [a.quizId, a]));

  return (
    <section dir="rtl" className="mt-8 space-y-3">
      <h2 className="text-xl font-bold">امتحانات الدرس</h2>
      {rows.map(({ quiz }) => {
        const a = by.get(quiz.id);
        return (
          <Link
            key={quiz.id}
            href={`/student/quizzes/${quiz.id}`}
            className="flex items-center justify-between rounded-xl border p-4 hover:shadow"
          >
            <span className="font-bold">🎮 {quiz.title}</span>
            <span className="text-sm">
              {a?.status === "COMPLETED" ? `✅ ${a.score} نقطة` : a ? "⏳ كمّل" : "🚀 ابدأ"}
            </span>
          </Link>
        );
      })}
    </section>
  );
}
