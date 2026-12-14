import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import { getCourseLessonOptions } from "@/lib/admin-exams";
import ConfirmDeleteButton from "@/app/dashboard/components/ConfirmDeleteButton";
import LessonExams from "@/app/dashboard/components/LessonExams";
import LessonForm from "./LessonForm";
import {
    createLesson,
    deleteLesson,
    setLessonPublished,
} from "./actions";

export const instant = false;

export default async function LessonsPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    await requireAdmin();

    const { id } = await params;

    const [course, lessons, courseOptions] = await Promise.all([
        db.orm.public.Course.where({ id }).first(),
        db.orm.public.Lesson.where({ courseId: id }).all(),
        getCourseLessonOptions(),
    ]);
    if (!course) {
        notFound();
    }

    const sortedLessons = [...lessons].sort((a, b) => a.order - b.order);

    return (
        <main className="min-h-screen p-6 sm:p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                <div>
                    <Link
                        href="/dashboard/courses"
                        className="mm-btn-ghost text-sm py-1.5 px-3"
                    >
                        ← Back to Courses
                    </Link>

                    <h1 className="text-3xl font-extrabold text-[var(--mm-ink)] mt-4">
                        {course.title} - Lessons
                    </h1>
                </div>

                <section className="mm-card p-6">
                    <h2 className="text-xl font-extrabold mb-4">Add New Lesson</h2>

                    <LessonForm
                        action={createLesson.bind(null, id)}
                        submitLabel="Save Lesson as Draft"
                    />
                </section>

                <section>
                    <h2 className="text-xl font-extrabold mb-4">
                        Lessons ({sortedLessons.length})
                    </h2>

                    {sortedLessons.length === 0 ? (
                        <p className="mm-card p-6 text-[var(--mm-muted)]">
                            No lessons found.
                        </p>
                    ) : (
                        <div className="grid gap-4">
                            {sortedLessons.map((lesson) => (
                                <div
                                    key={lesson.id}
                                    className="mm-card p-5"
                                >
                                    <div className="flex flex-wrap items-start justify-between gap-4">
                                        <div>
                                            <h3 className="font-extrabold text-lg text-[var(--mm-ink)]">
                                                {lesson.order}. {lesson.title}
                                            </h3>

                                            <p className="text-sm text-[var(--mm-body-text)] mt-1">
                                                Status:{" "}
                                                {lesson.isPublished
                                                    ? "Published"
                                                    : "Draft"}{" "}
                                                · {lesson.id}
                                            </p>

                                            {lesson.youtubeUrl && (
                                                <p className="text-xs text-[var(--mm-muted)] mt-1">
                                                    Video: {lesson.youtubeUrl}
                                                </p>
                                            )}
                                        </div>

                                        <div className="flex flex-wrap items-center gap-2">
                                            <form
                                                action={setLessonPublished.bind(
                                                    null,
                                                    lesson.id,
                                                    id,
                                                    !lesson.isPublished
                                                )}
                                            >
                                                <button
                                                    type="submit"
                                                    className={
                                                        lesson.isPublished
                                                            ? "mm-btn-ghost text-sm py-2 px-4"
                                                            : "mm-btn-secondary text-sm py-2 px-4"
                                                    }
                                                >
                                                    {lesson.isPublished
                                                        ? "Unpublish"
                                                        : "Publish Lesson"}
                                                </button>
                                            </form>

                                            <Link
                                                href={`/dashboard/courses/${id}/lessons/${lesson.id}/edit`}
                                                className="mm-btn-ghost text-sm py-2 px-4"
                                            >
                                                Edit
                                            </Link>

                                            <form
                                                action={deleteLesson.bind(
                                                    null,
                                                    lesson.id,
                                                    id
                                                )}
                                            >
                                                <ConfirmDeleteButton
                                                    confirmMessage={`Delete lesson "${lesson.title}" and all its exams?`}
                                                />
                                            </form>
                                        </div>
                                    </div>

                                    <LessonExams
                                        lessonId={lesson.id}
                                        courseOptions={courseOptions}
                                        redirectTo={`/dashboard/courses/${id}/lessons`}
                                    />
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
