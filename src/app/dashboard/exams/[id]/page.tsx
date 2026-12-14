import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import { countQuestions } from "@/lib/exam-schema";
import { getCourseLessonOptions, toDatetimeLocal } from "@/lib/admin-exams";
import ConfirmDeleteButton from "@/app/dashboard/components/ConfirmDeleteButton";
import ExamForm from "../ExamForm";
import {
    assignCourseStudents,
    deleteExam,
    resetAttempt,
    saveAssignments,
    updateExam,
} from "../actions";

export const instant = false;

export default async function ExamDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    await requireAdmin();

    const { id } = await params;

    const [exam, courseOptions] = await Promise.all([
        db.orm.public.Exam.where({ id }).first(),
        getCourseLessonOptions(),
    ]);

    if (!exam) {
        notFound();
    }

    const lesson = await db.orm.public.Lesson
        .where({ id: exam.lessonId })
        .first();

    const course = lesson
        ? await db.orm.public.Course.where({ id: lesson.courseId }).first()
        : null;

    const users = await db.orm.public.User.all();
    const students = users
        .filter((user) => user.role === "STUDENT")
        .sort((a, b) => a.name.localeCompare(b.name));

    const assignments = await db.orm.public.ExamAssignment
        .where({ examId: id })
        .all();

    const attempts = await db.orm.public.ExamAttempt
        .where({ examId: id })
        .all();

    const assigned = new Set(
        assignments.filter((a) => a.active).map((a) => a.studentId)
    );

    const total = countQuestions(exam.content);

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-5xl mx-auto space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-2">
                        <div className="flex gap-4 text-sm">
                            <Link
                                href="/dashboard/exams"
                                className="text-blue-600 hover:underline"
                            >
                                ← All exams
                            </Link>

                            {lesson && (
                                <Link
                                    href={`/dashboard/courses/${lesson.courseId}/lessons/${lesson.id}/exams`}
                                    className="text-blue-600 hover:underline"
                                >
                                    All exams of this lesson
                                </Link>
                            )}
                        </div>

                        <h1 className="text-3xl font-bold">{exam.title}</h1>

                        <p className="text-gray-600">
                            {course?.title ?? "Unknown course"} › {lesson?.title ?? "Unknown lesson"} · {total} questions
                        </p>
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            href={`/dashboard/exams/${id}/edit`}
                            className="border bg-white px-4 py-2 rounded-lg text-sm hover:bg-gray-50"
                        >
                            Edit Exam
                        </Link>

                        <form action={deleteExam.bind(null, id)}>
                            <ConfirmDeleteButton
                                label="Delete Exam"
                                confirmMessage={`Delete exam "${exam.title}" and all its assignments/attempts?`}
                            />
                        </form>
                    </div>
                </div>

                <details className="bg-white p-6 rounded-xl shadow">
                    <summary className="cursor-pointer text-xl font-bold select-none">
                        Edit Exam (Inline)
                    </summary>

                    <div className="mt-4">
                        <ExamForm
                            courses={courseOptions}
                            action={updateExam.bind(null, id)}
                            submitLabel="Save Exam Changes"
                            initialValues={{
                                lessonId: exam.lessonId,
                                title: exam.title,
                                dueAt: toDatetimeLocal(exam.dueAt),
                                json: JSON.stringify(exam.content, null, 2),
                            }}
                        />
                    </div>
                </details>

                <form
                    action={saveAssignments.bind(null, id)}
                    className="bg-white p-6 rounded-xl shadow space-y-4"
                >
                    <div className="flex flex-wrap gap-3">
                        <button
                            type="submit"
                            className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
                        >
                            Save assignments
                        </button>

                        <button
                            type="submit"
                            formAction={assignCourseStudents.bind(null, id)}
                            className="border px-5 py-3 rounded-lg hover:bg-gray-50"
                        >
                            Assign all students of this course
                        </button>
                    </div>

                    {students.length === 0 ? (
                        <p className="text-gray-600">No students yet.</p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-sm">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="p-3 w-12">Assign</th>
                                        <th className="p-3">Student</th>
                                        <th className="p-3">Status</th>
                                        <th className="p-3">Score</th>
                                        <th className="p-3">Correct</th>
                                        <th className="p-3">Submitted</th>
                                        <th className="p-3" />
                                    </tr>
                                </thead>

                                <tbody>
                                    {students.map((student) => {
                                        const attempt = attempts.find(
                                            (a) => a.studentId === student.id
                                        );
                                        const isAssigned = assigned.has(student.id);

                                        return (
                                            <tr key={student.id} className="border-t">
                                                <td className="p-3">
                                                    <input
                                                        type="checkbox"
                                                        name="studentIds"
                                                        value={student.id}
                                                        defaultChecked={isAssigned}
                                                    />
                                                </td>

                                                <td className="p-3">
                                                    {student.name}{" "}
                                                    <span className="text-gray-400">
                                                        {student.email}
                                                    </span>
                                                </td>

                                                <td className="p-3">
                                                    {!attempt
                                                        ? isAssigned
                                                            ? "Not started"
                                                            : "—"
                                                        : attempt.status === "COMPLETED"
                                                            ? "Completed"
                                                            : attempt.currentIndex === 0
                                                                ? isAssigned ? "Not started" : "—"
                                                                : `In progress (${attempt.currentIndex}/${total})`}
                                                </td>

                                                <td className="p-3">
                                                    {attempt && attempt.currentIndex > 0 ? attempt.score : ""}
                                                </td>

                                                <td className="p-3">
                                                    {attempt && attempt.currentIndex > 0
                                                        ? `${attempt.correctCount}/${total}`
                                                        : ""}
                                                </td>

                                                <td className="p-3 text-gray-600">
                                                    {attempt?.submittedAt
                                                        ? new Date(attempt.submittedAt).toLocaleString()
                                                        : ""}
                                                </td>

                                                <td className="p-3">
                                                    {attempt && attempt.currentIndex > 0 && (
                                                        <button
                                                            type="submit"
                                                            formAction={resetAttempt.bind(null, attempt.id, id)}
                                                            className="text-red-600 hover:underline"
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
                        </div>
                    )}
                </form>
            </div>
        </main>
    );
}
