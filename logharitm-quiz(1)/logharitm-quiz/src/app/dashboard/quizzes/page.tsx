import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/guards";

export default async function QuizzesPage() {
  await requireRole("ADMIN");
  const quizzes = await prisma.quiz.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      lesson: { include: { course: true } },
      _count: { select: { assignments: true, attempts: true } },
    },
  });

  return (
    <div className="space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Exams</h1>
        <Link href="/dashboard/quizzes/new" className="rounded bg-black px-4 py-2 text-white">
          + New exam
        </Link>
      </div>

      <table className="w-full text-left text-sm">
        <thead className="border-b text-gray-500">
          <tr>
            <th className="py-2">Exam</th>
            <th>Course › Lesson</th>
            <th>Questions</th>
            <th>Assigned</th>
            <th>Started</th>
          </tr>
        </thead>
        <tbody>
          {quizzes.map((q) => (
            <tr key={q.id} className="border-b">
              <td className="py-2">
                <Link href={`/dashboard/quizzes/${q.id}`} className="font-medium underline">
                  {q.title}
                </Link>
              </td>
              <td>
                {q.lesson.course.title} › {q.lesson.title}
              </td>
              <td>{(q.content as { questions?: unknown[] }).questions?.length ?? 0}</td>
              <td>{q._count.assignments}</td>
              <td>{q._count.attempts}</td>
            </tr>
          ))}
          {quizzes.length === 0 && (
            <tr>
              <td colSpan={5} className="py-6 text-center text-gray-500">
                No exams yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
