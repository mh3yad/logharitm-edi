import Link from "next/link";
import { db } from "@/lib/prisma";
import { countQuestions } from "@/lib/exam-schema";
import {
    type CourseLessonOption,
    getCourseLessonOptions,
    toDatetimeLocal,
} from "@/lib/admin-exams";
import ConfirmDeleteButton from "@/app/dashboard/components/ConfirmDeleteButton";
import ExamForm from "@/app/dashboard/exams/ExamForm";
import { deleteExam, updateExam } from "@/app/dashboard/exams/actions";

/**
 * All exams of ONE lesson, with assigned / completed counts and inline edit/delete.
 * Usage: <LessonExams lessonId={lesson.id} />
 */
export default async function LessonExams({
    lessonId,
    courseOptions,
    redirectTo,
}: {
    lessonId: string;
    courseOptions?: CourseLessonOption[];
    redirectTo?: string;
}) {
    const [exams, assignments, attempts, resolvedCourses] = await Promise.all([
        db.orm.public.Exam.where({ lessonId }).all(),
        db.orm.public.ExamAssignment.all(),
        db.orm.public.ExamAttempt.all(),
        courseOptions ? Promise.resolve(courseOptions) : getCourseLessonOptions(),
    ]);

    return (
        <div className="mt-4 border-t border-[var(--mm-line)] pt-4 space-y-3">
            <div className="flex items-center justify-between">
                <h4 className="font-bold text-[var(--mm-ink)]">
                    Exams ({exams.length})
                </h4>

                <Link
                    href={`/dashboard/exams/new?lessonId=${lessonId}`}
                    className="text-sm font-bold text-[var(--mm-teal-deep)] hover:underline"
                >
                    + Add exam
                </Link>
            </div>

            {exams.length === 0 ? (
                <p className="text-sm text-[var(--mm-muted)]">
                    No exams for this lesson yet.
                </p>
            ) : (
                <ul className="divide-y divide-[var(--mm-line)] border border-[var(--mm-line)] rounded-2xl text-sm bg-[#fffcf9]">
                    {exams.map((exam) => {
                        const assigned = assignments.filter(
                            (a) => a.examId === exam.id && a.active
                        ).length;

                        const completed = attempts.filter(
                            (a) =>
                                a.examId === exam.id &&
                                a.status === "COMPLETED"
                        ).length;

                        return (
                            <li key={exam.id} className="p-3 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span>
                                        <b>{exam.title}</b>{" "}
                                        <span className="text-gray-500">
                                            · {countQuestions(exam.content)}{" "}
                                            questions
                                        </span>
                                    </span>

                                    <span className="flex flex-wrap items-center gap-4 text-gray-600">
                                        <span>
                                            {assigned} assigned · {completed}{" "}
                                            completed
                                        </span>

                                        <Link
                                            href={`/dashboard/exams/${exam.id}/edit`}
                                            className="text-gray-700 hover:underline"
                                        >
                                            Full edit
                                        </Link>

                                        <Link
                                            href={`/dashboard/exams/${exam.id}`}
                                            className="text-blue-600 hover:underline"
                                        >
                                            Assign / results
                                        </Link>

                                        <form
                                            action={deleteExam.bind(
                                                null,
                                                exam.id
                                            )}
                                        >
                                            {redirectTo && (
                                                <input
                                                    type="hidden"
                                                    name="redirectTo"
                                                    value={redirectTo}
                                                />
                                            )}
                                            <ConfirmDeleteButton
                                                confirmMessage={`Delete exam "${exam.title}" and all its assignments/attempts?`}
                                                className="text-red-600 text-sm hover:underline"
                                            />
                                        </form>
                                    </span>
                                </div>

                                <details className="border border-[var(--mm-line)] rounded-xl p-3 bg-[var(--mm-soft)]">
                                    <summary className="cursor-pointer font-bold text-[var(--mm-orange-deep)] select-none">
                                        Edit Exam Inline
                                    </summary>

                                    <div className="mt-3">
                                        <ExamForm
                                            courses={resolvedCourses}
                                            action={updateExam.bind(
                                                null,
                                                exam.id
                                            )}
                                            submitLabel="Save Exam Changes"
                                            redirectTo={redirectTo}
                                            initialValues={{
                                                lessonId: exam.lessonId,
                                                title: exam.title,
                                                dueAt: toDatetimeLocal(
                                                    exam.dueAt
                                                ),
                                                json: JSON.stringify(
                                                    exam.content,
                                                    null,
                                                    2
                                                ),
                                            }}
                                        />
                                    </div>
                                </details>
                            </li>
                        );
                    })}
                </ul>
            )}
        </div>
    );
}
