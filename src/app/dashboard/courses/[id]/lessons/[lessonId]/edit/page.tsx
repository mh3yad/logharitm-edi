import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import LessonForm from "../../LessonForm";
import { updateLesson } from "../../actions";

export const instant = false;

export default async function EditLessonPage({
    params,
}: {
    params: Promise<{ id: string; lessonId: string }>;
}) {
    await requireAdmin();

    const { id, lessonId } = await params;

    const [course, lesson] = await Promise.all([
        db.orm.public.Course.where({ id }).first(),
        db.orm.public.Lesson.where({ id: lessonId, courseId: id }).first(),
    ]);

    if (!course || !lesson) {
        notFound();
    }

    return (
        <main className="min-h-screen p-6 sm:p-8">
            <div className="max-w-5xl mx-auto space-y-6">
                <div>
                    <Link
                        href={`/dashboard/courses/${id}/lessons`}
                        className="mm-btn-ghost text-sm py-1.5 px-3"
                    >
                        ← Back to {course.title} Lessons
                    </Link>

                    <h1 className="text-3xl font-extrabold text-[var(--mm-ink)] mt-3">
                        Edit Lesson: {lesson.title}
                    </h1>
                </div>

                <section className="mm-card p-6">
                    <LessonForm
                        action={updateLesson.bind(null, lessonId, id)}
                        submitLabel="Save Lesson Changes"
                        initialValues={{
                            title: lesson.title,
                            order: lesson.order,
                            youtubeUrl: lesson.youtubeUrl ?? "",
                            isPublished: lesson.isPublished,
                            content: JSON.stringify(lesson.content, null, 2),
                        }}
                    />
                </section>
            </div>
        </main>
    );
}
