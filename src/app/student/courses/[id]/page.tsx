import { auth } from "@/../auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/prisma";

export const instant = false;

export default async function StudentCoursePage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

    if (session.user.role !== "STUDENT") {
        redirect("/dashboard");
    }

    const { id } = await params;

    // Check if the student is assigned to this course
    const assignment = await db.orm.public.StudentCourse
        .where({
            studentId: session.user.id,
            courseId: id,
        })
        .first();

    if (!assignment) {
        redirect("/student");
    }

    // Get course details
    const course = await db.orm.public.Course
        .where({ id })
        .first();

    if (!course) {
        notFound();
    }

    // Get published lessons
    const lessons = await db.orm.public.Lesson
        .where({
            courseId: id,
            isPublished: true,
        })
        .all();

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-5xl mx-auto">

                <a
                    href="/student"
                    className="text-blue-600 hover:underline"
                >
                    ← Back to My Courses
                </a>

                <section className="bg-white p-6 rounded-xl shadow mt-6">
                    <h1 className="text-3xl font-bold">
                        {course.title}
                    </h1>

                    <p className="text-gray-600 mt-3">
                        {course.description || "No description"}
                    </p>
                </section>

                <section className="mt-8">
                    <h2 className="text-2xl font-bold mb-4">
                        Lessons ({lessons.length})
                    </h2>

                    {lessons.length === 0 ? (
                        <p className="bg-white p-6 rounded-lg">
                            No lessons available yet.
                        </p>
                    ) : (
                        <div className="grid gap-4">
                                {lessons.map((lesson) => (
                                    <a
                                        key={lesson.id}
                                        href={`/student/courses/${id}/lessons/${lesson.id}`}
                                        className="block bg-white p-4 rounded-lg shadow hover:shadow-md"
                                    >
                                        {lesson.order}. {lesson.title}
                                    </a>
                                ))}
                        </div>
                    )}
                </section>

            </div>
        </main>
    );
}   