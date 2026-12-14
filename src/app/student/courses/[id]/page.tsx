import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { requireStudent } from "@/lib/guards";
import { getStudentExamData } from "@/lib/student-exams";
import StudentNav from "@/app/student/components/StudentNav";

export const instant = false;

export default async function StudentCoursePage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const user = await requireStudent();
    const { id } = await params;

    const assignment = await db.orm.public.StudentCourse
        .where({
            studentId: user.id,
            courseId: id,
        })
        .first();

    if (!assignment) {
        redirect("/student");
    }

    const [course, rawLessons, examData] = await Promise.all([
        db.orm.public.Course.where({ id }).first(),
        db.orm.public.Lesson.where({ courseId: id, isPublished: true }).all(),
        getStudentExamData(user.id),
    ]);

    if (!course) {
        notFound();
    }

    const lessons = [...rawLessons].sort((a, b) => a.order - b.order);

    return (
        <div dir="rtl" className="min-h-screen">
            <StudentNav
                studentName={user.name}
                finishedCount={examData.finished.length}
                active="home"
            />

            <main className="max-w-5xl mx-auto p-6 sm:p-8 space-y-8">
                <Link
                    href="/student"
                    className="mm-btn-ghost text-sm py-2 px-4"
                >
                    ← ارجع لكل الكورسات
                </Link>

                <section className="mm-card p-6 sm:p-8 space-y-2">
                    <span className="mm-eyebrow">📚 خريطة الكورس</span>
                    <h1 className="text-3xl font-extrabold text-[var(--mm-ink)]">
                        {course.title}
                    </h1>
                    <p className="text-[var(--mm-body-text)]">
                        {course.description ||
                            "اتعلم خطوة بخطوة واختبر نفسك بعد كل درس!"}
                    </p>
                </section>

                <section className="space-y-4">
                    <h2 className="text-2xl font-extrabold text-[var(--mm-ink)]">
                        الدروس ({lessons.length}) 🗺️
                    </h2>

                    {lessons.length === 0 ? (
                        <div className="mm-card p-8 text-center text-[var(--mm-body-text)]">
                            لسه مفيش دروس منشورة في الكورس ده — قريب جداً! 🚧
                        </div>
                    ) : (
                        <div className="grid gap-4">
                            {lessons.map((lesson, idx) => (
                                <Link
                                    key={lesson.id}
                                    href={`/student/courses/${id}/lessons/${lesson.id}`}
                                    className="mm-card p-5 hover:-translate-y-0.5 transition flex flex-wrap items-center justify-between gap-4"
                                >
                                    <div className="flex items-center gap-4">
                                        <span className="w-10 h-10 rounded-full bg-[var(--mm-orange)] text-white font-black flex items-center justify-center shrink-0">
                                            {idx + 1}
                                        </span>
                                        <div>
                                            <h3 className="text-lg font-extrabold text-[var(--mm-ink)]">
                                                {lesson.title}
                                            </h3>
                                            <p className="text-xs text-[var(--mm-muted)]">
                                                درس تفاعلي سهل وسريع ⚡
                                            </p>
                                        </div>
                                    </div>

                                    <span className="mm-btn-secondary text-sm py-2 px-5">
                                        افتح الدرس 📖
                                    </span>
                                </Link>
                            ))}
                        </div>
                    )}
                </section>
            </main>
        </div>
    );
}
