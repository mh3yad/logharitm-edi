import Link from "next/link";
import { db } from "@/lib/prisma";
import { countQuestions } from "@/lib/exam-schema";

/**
 * All exams of ONE lesson, with assigned / completed counts.
 * Usage: <LessonExams lessonId={lesson.id} />
 */
export default async function LessonExams({
    lessonId,
}: {
    lessonId: string;
}) {
    const exams = await db.orm.public.Exam.where({ lessonId }).all();
    const assignments = await db.orm.public.ExamAssignment.all();
    const attempts = await db.orm.public.ExamAttempt.all();

    return (
        <div className="mt-4 border-t pt-4 space-y-3">
            <div className="flex items-center justify-between">
                <h4 className="font-semibold">
                    Exams ({exams.length})
                </h4>

                <Link
                    href={`/dashboard/exams/new?lessonId=${lessonId}`}
                    className="text-sm text-blue-600 hover:underline"
                >
                    + Add exam
                </Link>
            </div>

            {exams.length === 0 ? (
                <p className="text-sm text-gray-500">
                    No exams for this lesson yet.
                </p>
            ) : (
                <ul className="divide-y border rounded-lg text-sm">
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
                            <li
                                key={exam.id}
                                className="flex flex-wrap items-center justify-between gap-2 p-3"
                            >
                                <span>
                                    <b>{exam.title}</b>{" "}
                                    <span className="text-gray-500">
                                        · {countQuestions(exam.content)} questions
                                    </span>
                                </span>

                                <span className="flex items-center gap-4 text-gray-600">
                                    <span>
                                        {assigned} assigned · {completed} completed
                                    </span>

                                    <Link
                                        href={`/dashboard/exams/${exam.id}`}
                                        className="text-blue-600 hover:underline"
                                    >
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
