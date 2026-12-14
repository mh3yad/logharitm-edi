import Link from "next/link";
import type { StudentExamItem } from "@/lib/student-exams";

/** Student dashboard widget: shows ONLY unfinished exams; finished ones live on /student/exams/finished. */
export default function AssignedExams({
    pending,
    finishedCount,
}: {
    pending: StudentExamItem[];
    finishedCount: number;
}) {
    if (pending.length === 0 && finishedCount === 0) {
        return null;
    }

    return (
        <section dir="rtl" className="mt-10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-2xl font-extrabold text-[var(--mm-ink)]">
                        <span className="text-[var(--mm-orange)]">{"{ "}</span>
                        تحديات مستنياك 🎮
                        <span className="text-[var(--mm-orange)]">{" }"}</span>
                    </h2>
                    <p className="text-sm text-[var(--mm-body-text)] mt-1">
                        جاوب بسرعة عشان تجمع نقط بونص وسلسلة انتصارات! ⚡
                    </p>
                </div>

                {finishedCount > 0 && (
                    <Link
                        href="/student/exams/finished"
                        className="mm-btn-ghost text-sm py-2 px-4"
                    >
                        🏆 شوف الامتحانات المخلّصة ({finishedCount})
                    </Link>
                )}
            </div>

            {pending.length === 0 ? (
                <div className="mm-card-soft p-6 text-center space-y-3">
                    <div className="text-4xl">🎉🦸‍♂️🏆</div>
                    <h3 className="text-xl font-extrabold text-[var(--mm-ink)]">
                        وحش الكود! خلّصت كل الامتحانات اللي عليك!
                    </h3>
                    <p className="text-sm text-[var(--mm-body-text)]">
                        تقدر تتفرج على شهاداتك ونقطك في صفحة الامتحانات المخلّصة.
                    </p>
                    <Link
                        href="/student/exams/finished"
                        className="mm-btn-primary text-sm"
                    >
                        افتح لوحة الأبطال 🏆
                    </Link>
                </div>
            ) : (
                <div className="grid gap-4 md:grid-cols-2">
                    {pending.map((exam) => {
                        const inProgress = exam.status === "IN_PROGRESS";

                        return (
                            <Link
                                key={exam.examId}
                                href={`/student/exams/${exam.examId}`}
                                className="mm-card p-6 hover:-translate-y-1 transition flex flex-col justify-between gap-4"
                            >
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-2">
                                        <span
                                            className={
                                                inProgress
                                                    ? "mm-tint-orange text-xs font-extrabold px-3 py-1 rounded-full"
                                                    : "mm-tint-sky text-xs font-extrabold px-3 py-1 rounded-full"
                                            }
                                        >
                                            {inProgress
                                                ? `⏳ واقف عند سؤال ${exam.currentIndex + 1}`
                                                : "🆕 تحدي جديد"}
                                        </span>

                                        <span className="text-xs font-bold text-[var(--mm-muted)]">
                                            {exam.questionCount} سؤال
                                        </span>
                                    </div>

                                    <h3 className="text-xl font-extrabold text-[var(--mm-ink)]">
                                        🎮 {exam.title}
                                    </h3>

                                    <p className="text-[var(--mm-body-text)] mt-1 text-sm">
                                        {exam.courseTitle} › {exam.lessonTitle}
                                    </p>
                                </div>

                                <span
                                    className={
                                        inProgress
                                            ? "mm-btn-secondary text-sm py-2.5 w-full"
                                            : "mm-btn-primary text-sm py-2.5 w-full"
                                    }
                                >
                                    {inProgress
                                        ? "كمّل المغامرة ⚡"
                                        : "يلا نلعب الامتحان! 🚀"}
                                </span>
                            </Link>
                        );
                    })}
                </div>
            )}
        </section>
    );
}
