import Link from "next/link";
import { prisma } from "@/lib/prisma";

/** Drop <AssignedQuizzes studentId={user.id} /> into the student dashboard. */
export default async function AssignedQuizzes({ studentId }: { studentId: string }) {
  const rows = await prisma.quizAssignment.findMany({
    where: { studentId },
    orderBy: { assignedAt: "desc" },
    include: { quiz: { include: { lesson: { include: { course: true } } } } },
  });
  const attempts = await prisma.quizAttempt.findMany({
    where: { studentId, quizId: { in: rows.map((r) => r.quizId) } },
  });
  const by = new Map(attempts.map((a) => [a.quizId, a]));

  if (rows.length === 0) return null;

  return (
    <section dir="rtl" className="space-y-3">
      <h2 className="text-xl font-bold">الكويزات</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        {rows.map(({ quiz }) => {
          const a = by.get(quiz.id);
          const done = a?.status === "COMPLETED";
          return (
            <Link
              key={quiz.id}
              href={`/student/quizzes/${quiz.id}`}
              className="block rounded-xl border p-4 hover:shadow"
            >
              <div className="font-bold">🎮 {quiz.title}</div>
              <div className="text-sm text-gray-500">
                {quiz.lesson.course.title} › {quiz.lesson.title}
              </div>
              <div className="mt-2 text-sm">
                {done ? `✅ خلصت · ${a!.score} نقطة` : a ? "⏳ كمّل من حيث وقفت" : "🚀 ابدأ الكويز"}
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
