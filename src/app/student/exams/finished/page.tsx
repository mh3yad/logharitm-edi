import Link from "next/link";
import { requireStudent } from "@/lib/guards";
import { getStudentExamData } from "@/lib/student-exams";
import StudentNav from "@/app/student/components/StudentNav";

export const instant = false;

function rankBadge(totalPoints: number, finishedCount: number) {
    if (finishedCount === 0) return "مستكشف مبتدئ 🐣";
    if (totalPoints >= finishedCount * 1500) return "أسطورة البرمجة 👑";
    if (totalPoints >= finishedCount * 800) return "صاروخ الكود 🚀";
    return "بطل شاطر ⭐";
}

export default async function FinishedExamsPage() {
    const user = await requireStudent();
    const { finished, totalPoints } = await getStudentExamData(user.id);

    return (
        <div dir="rtl" className="min-h-screen">
            <StudentNav
                studentName={user.name}
                finishedCount={finished.length}
                active="finished"
            />

            <main className="max-w-5xl mx-auto p-6 sm:p-8 space-y-8">
                <header className="mm-card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-6">
                    <div className="space-y-2">
                        <span className="mm-eyebrow">🏆 قاعة الأبطال</span>
                        <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--mm-ink)]">
                            امتحاناتك المخلّصة يا {user.name}! 🎉
                        </h1>
                        <p className="text-[var(--mm-body-text)]">
                            كل امتحان خلّصته هنا بيحسبلك نقط وبيرفع مستواك!
                        </p>
                    </div>

                    <div className="mm-card-soft px-6 py-4 text-center space-y-1">
                        <p className="text-xs font-bold text-[var(--mm-muted)]">
                            مجموع نقطك
                        </p>
                        <p className="text-3xl font-black text-[var(--mm-orange)]">
                            {totalPoints} ⭐
                        </p>
                        <p className="text-sm font-extrabold text-[var(--mm-teal-deep)]">
                            {rankBadge(totalPoints, finished.length)}
                        </p>
                    </div>
                </header>

                {finished.length === 0 ? (
                    <section className="mm-card p-10 text-center space-y-4">
                        <div className="text-5xl">🛸🎮</div>
                        <h2 className="text-2xl font-extrabold">
                            لسه مفيش امتحانات مخلّصة هنا!
                        </h2>
                        <p className="text-[var(--mm-body-text)]">
                            ارجع لصفحة مغامراتك واختار أول امتحان تكسّر بيه الأرقام القياسية.
                        </p>
                        <Link href="/student" className="mm-btn-primary">
                            يلا نبدأ امتحان 🚀
                        </Link>
                    </section>
                ) : (
                    <section className="grid gap-4 md:grid-cols-2">
                        {finished.map((exam) => {
                            const percent =
                                exam.questionCount > 0
                                    ? Math.round(
                                          (exam.correctCount /
                                              exam.questionCount) *
                                              100
                                      )
                                    : 0;

                            return (
                                <div
                                    key={exam.examId}
                                    className="mm-card p-6 flex flex-col justify-between gap-4"
                                >
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="mm-tint-green text-xs font-extrabold px-3 py-1 rounded-full">
                                                ✅ مكتمل · {percent}%
                                            </span>
                                            <span className="text-lg font-black text-[var(--mm-orange)]">
                                                {exam.score} نقطة ⭐
                                            </span>
                                        </div>

                                        <h2 className="text-xl font-extrabold text-[var(--mm-ink)]">
                                            🏅 {exam.title}
                                        </h2>

                                        <p className="text-sm text-[var(--mm-body-text)]">
                                            {exam.courseTitle} ›{" "}
                                            {exam.lessonTitle}
                                        </p>

                                        <p className="text-sm font-bold text-[var(--mm-teal-deep)]">
                                            جاوبت {exam.correctCount} من{" "}
                                            {exam.questionCount} صح!
                                        </p>

                                        {exam.submittedAt && (
                                            <p className="text-xs text-[var(--mm-muted)]">
                                                خلصته يوم{" "}
                                                {new Date(
                                                    exam.submittedAt
                                                ).toLocaleString("ar-EG")}
                                            </p>
                                        )}
                                    </div>

                                    <Link
                                        href={`/student/exams/${exam.examId}`}
                                        className="mm-btn-secondary text-sm py-2.5 w-full"
                                    >
                                        شوف شهادتك وملخص النتيجة 🎖️
                                    </Link>
                                </div>
                            );
                        })}
                    </section>
                )}
            </main>
        </div>
    );
}
