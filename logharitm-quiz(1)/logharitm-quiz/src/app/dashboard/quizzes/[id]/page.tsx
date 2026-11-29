import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/guards";
import { assignCourseStudents, deleteQuiz, resetAttempt, saveAssignments } from "../actions";

export default async function QuizDetailPage({ params }: { params: Promise<{ id: string }> }) {
  await requireRole("ADMIN");
  const { id } = await params;

  const quiz = await prisma.quiz.findUnique({
    where: { id },
    include: {
      lesson: { include: { course: true } },
      assignments: true,
      attempts: true,
    },
  });
  if (!quiz) notFound();

  const students = await prisma.user.findMany({
    where: { role: "STUDENT" },
    orderBy: { name: "asc" },
  });
  const assigned = new Set(quiz.assignments.map((a) => a.studentId));
  const attemptBy = new Map(quiz.attempts.map((a) => [a.studentId, a]));
  const total = (quiz.content as { questions?: unknown[] }).questions?.length ?? 0;

  return (
    <div className="space-y-6 p-6">
      <div>
        <Link href="/dashboard/quizzes" className="text-sm text-gray-500 underline">
          ← All exams
        </Link>
        <Link
          href={`/dashboard/courses/${quiz.lesson.courseId}/lessons/${quiz.lessonId}/exams`}
          className="ml-3 text-sm text-gray-500 underline"
        >
          All exams of this lesson
        </Link>
        <h1 className="mt-1 text-2xl font-bold">{quiz.title}</h1>
        <p className="text-gray-600">
          {quiz.lesson.course.title} › {quiz.lesson.title} · {total} questions
        </p>
      </div>

      <form action={saveAssignments.bind(null, quiz.id)} className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <button className="rounded bg-black px-4 py-2 text-white">Save assignments</button>
          <button
            formAction={assignCourseStudents.bind(null, quiz.id)}
            className="rounded border px-4 py-2"
          >
            Assign all students of this course
          </button>
        </div>

        <table className="w-full text-left text-sm">
          <thead className="border-b text-gray-500">
            <tr>
              <th className="w-10 py-2">✓</th>
              <th>Student</th>
              <th>Status</th>
              <th>Score</th>
              <th>Correct</th>
              <th>Submitted</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {students.map((s) => {
              const a = attemptBy.get(s.id);
              return (
                <tr key={s.id} className="border-b">
                  <td className="py-2">
                    <input
                      type="checkbox"
                      name="studentIds"
                      value={s.id}
                      defaultChecked={assigned.has(s.id)}
                    />
                  </td>
                  <td>
                    {s.name} <span className="text-gray-400">{s.email}</span>
                  </td>
                  <td>
                    {!assigned.has(s.id)
                      ? "—"
                      : !a
                        ? "Not started"
                        : a.status === "COMPLETED"
                          ? "Completed"
                          : `In progress (${a.currentIndex}/${total})`}
                  </td>
                  <td>{a ? a.score : ""}</td>
                  <td>{a ? `${a.correctCount}/${total}` : ""}</td>
                  <td>{a?.submittedAt ? a.submittedAt.toLocaleString("en-GB") : ""}</td>
                  <td>
                    {a && (
                      <button
                        formAction={resetAttempt.bind(null, a.id, quiz.id)}
                        className="text-red-600 underline"
                      >
                        Reset attempt
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </form>

      <form action={deleteQuiz.bind(null, quiz.id)}>
        <button className="text-sm text-red-600 underline">Delete this exam</button>
      </form>
    </div>
  );
}
