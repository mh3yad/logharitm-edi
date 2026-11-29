import Link from "next/link";
import { prisma } from "@/lib/prisma";

/** Exams of ONE lesson. Embed it in each lesson row/card of the admin lessons page:
 *  <LessonExams lessonId={lesson.id} />                                            */
export default async function LessonExams({ lessonId }: { lessonId: string }) {
  const exams = await prisma.quiz.findMany({
    where: { lessonId },
    orderBy: { createdAt: "asc" },
    include: { _count: { select: { assignments: true } }, attempts: { select: { status: true } } },
  });

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold">Exams ({exams.length})</h3>
        <Link href={`/dashboard/quizzes/new?lessonId=${lessonId}`} className="text-sm underline">
          + Add exam
        </Link>
      </div>
      {exams.length === 0 ? (
        <p className="text-sm text-gray-500">No exams for this lesson yet.</p>
      ) : (
        <ul className="divide-y rounded border text-sm">
          {exams.map((e) => {
            const total = (e.content as { questions?: unknown[] }).questions?.length ?? 0;
            const done = e.attempts.filter((a) => a.status === "COMPLETED").length;
            return (
              <li key={e.id} className="flex items-center justify-between p-2">
                <span>
                  <b>{e.title}</b> <span className="text-gray-500">· {total} questions</span>
                </span>
                <span className="flex items-center gap-3 text-gray-600">
                  <span>{e._count.assignments} assigned · {done} completed</span>
                  <Link href={`/dashboard/quizzes/${e.id}`} className="underline">
                    Assign / results
                  </Link>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
