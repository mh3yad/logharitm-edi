import Link from "next/link";
import { db } from "@/lib/prisma";
import { requireStudent } from "@/lib/guards";
import { getStudentExamData } from "@/lib/student-exams";
import AssignedExams from "@/app/student/components/AssignedExams";
import StudentNav from "@/app/student/components/StudentNav";

export const instant = false;

const TINTS = [
    "mm-tint-sky",
    "mm-tint-violet",
    "mm-tint-green",
    "mm-tint-orange",
];
const ICONS = ["🚀", "💻", "🤖", "🧠", "⚡", "🎮"];

export default async function StudentDashboard() {
    const user = await requireStudent();

    const [assignments, allCourses, examData] = await Promise.all([
        db.orm.public.StudentCourse.where({ studentId: user.id }).all(),
        db.orm.public.Course.all(),
        getStudentExamData(user.id),
    ]);

    const assignedCourseIds = new Set(assignments.map((a) => a.courseId));
    const courses = allCourses
        .filter((course) => assignedCourseIds.has(course.id))
        .sort((a, b) => a.title.localeCompare(b.title));

    return (
        <div dir="rtl" className="min-h-screen">
            <StudentNav
                studentName={user.name}
                finishedCount={examData.finished.length}
                active="home"
            />

            <main className="max-w-5xl mx-auto p-6 sm:p-8 space-y-10">
                <section className="mm-card p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="space-y-3 text-center md:text-right">
                        <span className="mm-eyebrow">
                            نادي أبطال البرمجة ⚡
                        </span>

                        <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--mm-ink)]">
                            أهلاً يا بطل،{" "}
                            <span className="text-[var(--mm-orange)]">
                                {user.name}
                            </span>
                            ! 🦸‍♂️
                        </h1>

                        <p className="text-[var(--mm-body-text)] max-w-xl leading-relaxed">
                            مغامرة الكود مستنياك! افتح دروسك، جرّب التحديات، واجمع
                            أعلى نقط عشان تبقى بطل لوغاريتم! 🚀✨
                        </p>

                        <div className="flex flex-wrap justify-center md:justify-start gap-2.5 pt-1">
                            <span className="mm-tint-sky text-xs font-extrabold px-3.5 py-1.5 rounded-full">
                                📚 {courses.length} كورسات
                            </span>
                            <span className="mm-tint-orange text-xs font-extrabold px-3.5 py-1.5 rounded-full">
                                🎯 {examData.pending.length} تحدي مستنيك
                            </span>
                            <Link
                                href="/student/exams/finished"
                                className="mm-tint-green text-xs font-extrabold px-3.5 py-1.5 rounded-full hover:opacity-85"
                            >
                                🏆 {examData.finished.length} مخلّصة
                            </Link>
                            <span className="mm-tint-violet text-xs font-extrabold px-3.5 py-1.5 rounded-full">
                                ⭐ {examData.totalPoints} نقطة
                            </span>
                        </div>
                    </div>

                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/logo.jpg"
                        alt="لوغاريتم"
                        className="w-28 h-28 sm:w-36 sm:h-36 rounded-3xl shadow-lg mm-float shrink-0"
                    />
                </section>

                <section className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <h2 className="text-2xl font-extrabold text-[var(--mm-ink)]">
                            <span className="text-[var(--mm-orange)]">
                                {"{ "}
                            </span>
                            كورساتك السحرية 📚
                            <span className="text-[var(--mm-orange)]">
                                {" }"}
                            </span>
                        </h2>
                        <span className="text-sm text-[var(--mm-muted)]">
                            اختار كورس وابدأ الاستكشاف
                        </span>
                    </div>

                    {courses.length === 0 ? (
                        <div className="mm-card p-8 text-center space-y-2">
                            <div className="text-4xl">🛸</div>
                            <p className="font-bold text-[var(--mm-ink)]">
                                لسه مفيش كورسات مفتوحة لك دلوقتي!
                            </p>
                            <p className="text-sm text-[var(--mm-muted)]">
                                اسأل المدرس بتاعك يفتحلك أول كورس.
                            </p>
                        </div>
                    ) : (
                        <div className="grid gap-5 md:grid-cols-2">
                            {courses.map((course, idx) => (
                                <Link
                                    key={course.id}
                                    href={`/student/courses/${course.id}`}
                                    className="mm-card p-6 hover:-translate-y-1 transition flex flex-col justify-between gap-4"
                                >
                                    <div className="flex items-start gap-4">
                                        <div
                                            className={`${TINTS[idx % TINTS.length]} w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0`}
                                        >
                                            {ICONS[idx % ICONS.length]}
                                        </div>

                                        <div>
                                            <h3 className="text-xl font-extrabold text-[var(--mm-ink)]">
                                                {course.title}
                                            </h3>
                                            <p className="text-[var(--mm-body-text)] text-sm mt-1">
                                                {course.description ||
                                                    "رحلة برمجة ممتعة مستنياك جوه!"}
                                            </p>
                                        </div>
                                    </div>

                                    <span className="mm-btn-secondary text-sm py-2.5 w-full">
                                        افتح الكورس وابدأ المغامرة 🚀
                                    </span>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>

                <AssignedExams
                    pending={examData.pending}
                    finishedCount={examData.finished.length}
                />
            </main>
        </div>
    );
}
