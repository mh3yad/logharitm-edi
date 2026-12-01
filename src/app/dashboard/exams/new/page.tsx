import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import ExamForm from "../ExamForm";

export const instant = false;

export default async function NewExamPage({
    searchParams,
}: {
    searchParams: Promise<{ lessonId?: string }>;
}) {
    await requireAdmin();

    const { lessonId } = await searchParams;

    const lessons = await db.orm.public.Lesson.all();
    const courses = await db.orm.public.Course.all();

    const courseOptions = [...courses]
        .sort((a, b) => a.title.localeCompare(b.title))
        .map((course) => ({
            id: course.id,
            title: course.title,
            lessons: lessons
                .filter((l) => l.courseId === course.id)
                .sort((a, b) => a.order - b.order)
                .map((l) => ({ id: l.id, title: `${l.order}. ${l.title}` })),
        }))
        .filter((c) => c.lessons.length > 0);

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-3xl mx-auto space-y-6">
                <h1 className="text-3xl font-bold">New Exam</h1>

                <section className="bg-white p-6 rounded-xl shadow">
                    <ExamForm
                        courses={courseOptions}
                        defaultLessonId={lessonId}
                    />
                </section>
            </div>
        </main>
    );
}