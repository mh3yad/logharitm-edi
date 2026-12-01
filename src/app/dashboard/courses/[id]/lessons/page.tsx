import { auth } from "@/../auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/prisma";
import { createLesson, publishLesson } from "./actions";
import LessonExams from "@/app/dashboard/components/LessonExams";

export const instant = false;

export default async function LessonsPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
        redirect("/login");
    }

    const { id } = await params;

    const course = await db.orm.public.Course
        .where({ id })
        .first();

    if (!course) {
        notFound();
    }

    const lessons = await db.orm.public.Lesson
        .where({ courseId: id })
        .all();

    const createLessonAction = createLesson.bind(null, id);

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-5xl mx-auto space-y-8">

                <div>
                    <a
                        href="/dashboard/courses"
                        className="text-blue-600 hover:underline"
                    >
                        ← Back to Courses
                    </a>

                    <h1 className="text-3xl font-bold mt-4">
                        {course.title} - Lessons
                    </h1>
                </div>

                <section className="bg-white p-6 rounded-xl shadow">
                    <h2 className="text-xl font-bold mb-4">
                        Add New Lesson
                    </h2>

                    <form
                        action={createLessonAction}
                        className="space-y-4"
                    >
                        <div>
                            <label className="block mb-2 font-medium">
                                Lesson JSON
                            </label>

                            <textarea
                                name="content"
                                required
                                rows={18}
                                placeholder="Paste your lesson JSON here..."
                                className="w-full border rounded-lg p-4 font-mono text-sm"
                            />
                        </div>

                        <button
                            type="submit"
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                        >
                            Save Lesson as Draft
                        </button>
                    </form>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">
                        Lessons ({lessons.length})
                    </h2>

                    {lessons.length === 0 ? (
                        <p className="bg-white p-6 rounded-lg">
                            No lessons found.
                        </p>
                    ) : (
                        <div className="grid gap-4">
                            {lessons.map((lesson) => (
                                <div
                                    key={lesson.id}
                                    className="bg-white p-5 rounded-lg shadow"
                                >
                                    <h3 className="font-bold text-lg">
                                        {lesson.order}. {lesson.title} . {lesson.id}
                                    </h3>

                                    <p className="text-sm text-gray-600 mt-2">
                                        Status: {lesson.isPublished ? "Published" : "Draft"}
                                    </p>
                                    {!lesson.isPublished && (
                                        <form
                                            action={publishLesson.bind(null, lesson.id, id)}
                                            className="mt-4"
                                        >
                                            <button
                                                type="submit"
                                                className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700"
                                            >
                                                Publish Lesson
                                            </button>
                                        </form>
                                    )}

                                    <LessonExams lessonId={lesson.id} />
                                </div>
                            ))}
                        </div>
                    )}
                </section>

            </div>
        </main>
    );
}