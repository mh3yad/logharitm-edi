import Link from "next/link";
import { db } from "@/lib/prisma";

/**
 * Student lesson page: the exams of THIS lesson that were assigned to THIS student.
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
        <section dir="rtl" className="mm-card p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-2xl font-extrabold text-[var(--mm-ink)]">
                    🎮 تحديات الدرس ده
                </h2>
                <span className="mm-eyebrow">ورّينا شطارتك! ⚡</span>
            </div>

            <div className="space-y-3">
                {mine.map((exam) => {
                    const attempt = attempts.find((a) => a.examId === exam.id);
                    const done = attempt?.status === "COMPLETED";

                    return (
                        <Link
                            key={exam.id}
                            href={
                                done
                                    ? "/student/exams/finished"
                                    : `/student/exams/${exam.id}`
                            }
                            className="flex flex-wrap items-center justify-between gap-3 border border-[var(--mm-line)] bg-[#fffcf9] rounded-2xl p-4 hover:border-[var(--mm-orange)] transition"
                        >
                            <span className="font-extrabold text-[var(--mm-ink)]">
                                🎯 {exam.title}
                            </span>

                            <span
                                className={
                                    done
                                        ? "mm-tint-green text-xs font-extrabold px-3 py-1.5 rounded-full"
                                        : attempt && attempt.currentIndex > 0
                                          ? "mm-tint-orange text-xs font-extrabold px-3 py-1.5 rounded-full"
                                          : "mm-btn-primary text-xs py-2 px-4"
                                }
                            >
                                {done
                                    ? `✅ خلصت (${attempt.score} نقطة) · في المخلّصة 🏆`
                                    : attempt && attempt.currentIndex > 0
                                      ? "⏳ كمّل من حيث وقفت"
                                      : "ابدأ التحدي 🚀"}
                            </span>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}
