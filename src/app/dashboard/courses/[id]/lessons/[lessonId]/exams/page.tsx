import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import LessonExams from "@/app/dashboard/components/LessonExams";

export const instant = false;

export default async function LessonExamsPage({
    params,
}: {
    params: Promise<{ id: string; lessonId: string }>;
}) {
    await requireAdmin();

    const { id, lessonId } = await params;

    const lesson = await db.orm.public.Lesson
        .where({ id: lessonId, courseId: id })
        .first();

    if (!lesson) {
        notFound();
    }

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-5xl mx-auto space-y-6">
                <Link
                    href={`/dashboard/courses/${id}/lessons`}
                    className="text-blue-600 hover:underline"
                >
                    ← Back to Lessons
                </Link>

                <h1 className="text-3xl font-bold">
                    Exams · {lesson.title}
                </h1>

                <section className="bg-white p-6 rounded-xl shadow">
                    <LessonExams
                        lessonId={lesson.id}
                        redirectTo={`/dashboard/courses/${id}/lessons/${lessonId}/exams`}
                    />
                </section>
            </div>
        </main>
    );
}
