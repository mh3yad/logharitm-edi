import Link from "next/link";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import { countQuestions } from "@/lib/exam-schema";
import ConfirmDeleteButton from "@/app/dashboard/components/ConfirmDeleteButton";
import { deleteExam } from "./actions";

export const instant = false;

export default async function ExamsPage() {
    await requireAdmin();

    const exams = await db.orm.public.Exam.all();
    const lessons = await db.orm.public.Lesson.all();
    const courses = await db.orm.public.Course.all();
    const assignments = await db.orm.public.ExamAssignment.all();
    const attempts = await db.orm.public.ExamAttempt.all();

    const sorted = [...exams].sort(
        (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

    return (
        <main className="min-h-screen p-6 sm:p-8">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex items-center justify-between">
                    <h1 className="text-3xl font-extrabold text-[var(--mm-ink)]">
                        Exams ({exams.length})
                    </h1>

                    <Link
                        href="/dashboard/exams/new"
                        className="mm-btn-primary text-sm"
                    >
                        + New Exam
                    </Link>
                </div>

                <section className="mm-card overflow-hidden">
                    {sorted.length === 0 ? (
                        <p className="p-6 text-[var(--mm-muted)]">No exams yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-[var(--mm-soft)] text-[var(--mm-ink)]">
                                    <tr>
                                        <th className="p-4">Exam</th>
                                        <th className="p-4">Course › Lesson</th>
                                        <th className="p-4">Questions</th>
                                        <th className="p-4">Assigned</th>
                                        <th className="p-4">Completed</th>
                                        <th className="p-4">Actions</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {sorted.map((exam) => {
                                        const lesson = lessons.find(
                                            (l) => l.id === exam.lessonId
                                        );
                                        const course = lesson
                                            ? courses.find((c) => c.id === lesson.courseId)
                                            : undefined;

                                        return (
                                            <tr key={exam.id} className="border-t">
                                                <td className="p-4">
                                                    <Link
                                                        href={`/dashboard/exams/${exam.id}`}
                                                        className="font-medium text-blue-600 hover:underline"
                                                    >
                                                        {exam.title}
                                                    </Link>
                                                </td>

                                                <td className="p-4">
                                                    {course?.title ?? "Unknown"} › {lesson?.title ?? "Unknown"}
                                                </td>

                                                <td className="p-4">
                                                    {countQuestions(exam.content)}
                                                </td>

                                                <td className="p-4">
                                                    {assignments.filter(
                                                        (a) => a.examId === exam.id && a.active
                                                    ).length}
                                                </td>

                                                <td className="p-4">
                                                    {attempts.filter(
                                                        (a) =>
                                                            a.examId === exam.id &&
                                                            a.status === "COMPLETED"
                                                    ).length}
                                                </td>

                                                <td className="p-4">
                                                    <div className="flex items-center gap-3">
                                                        <Link
                                                            href={`/dashboard/exams/${exam.id}/edit`}
                                                            className="text-blue-600 text-sm hover:underline"
                                                        >
                                                            Edit
                                                        </Link>

                                                        <form
                                                            action={deleteExam.bind(
                                                                null,
                                                                exam.id
                                                            )}
                                                        >
                                                            <ConfirmDeleteButton
                                                                confirmMessage={`Delete exam "${exam.title}" and all its assignments/attempts?`}
                                                                className="text-red-600 text-sm hover:underline"
                                                            />
                                                        </form>
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
