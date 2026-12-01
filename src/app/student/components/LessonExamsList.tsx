import Link from "next/link";
import { db } from "@/lib/prisma";

/**
 * Student lesson page: the exams of THIS lesson that were assigned to THIS student.
 * Usage: <LessonExamsList studentId={session.user.id} lessonId={lessonId} />
 */
export default async function LessonExamsList({
    studentId,
    lessonId,
}: {
    studentId: string;
    lessonId: string;
}) {
    const exams = await db.orm.public.Exam.where({ lessonId }).all();

    if (exams.length === 0) return null;

    const assignments = (
        await db.orm.public.ExamAssignment.where({ studentId }).all()
    ).filter((a) => a.active);

    const mine = exams.filter((exam) =>
        assignments.some((a) => a.examId === exam.id)
    );

    if (mine.length === 0) return null;

    const attempts = await db.orm.public.ExamAttempt
        .where({ studentId })
        .all();

    return (
        <section dir="rtl" className="bg-white rounded-xl p-6 shadow space-y-3">
            <h2 className="text-2xl font-bold">امتحانات الدرس</h2>

            {mine.map((exam) => {
                const attempt = attempts.find((a) => a.examId === exam.id);

                return (
                    <Link
                        key={exam.id}
                        href={`/student/exams/${exam.id}`}
                        className="flex items-center justify-between border rounded-lg p-4 hover:shadow"
                    >
                        <span className="font-bold">🎮 {exam.title}</span>

                        <span className="text-sm">
                            {attempt?.status === "COMPLETED"
                                ? `✅ ${attempt.score} نقطة`
                                : attempt && attempt.currentIndex > 0
                                    ? "⏳ كمّل"
                                    : "🚀 ابدأ"}
                        </span>
                    </Link>
                );
            })}
        </section>
    );
}
