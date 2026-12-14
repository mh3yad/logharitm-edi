import Link from "next/link";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import ConfirmDeleteButton from "@/app/dashboard/components/ConfirmDeleteButton";
import CourseEditForm from "./CourseEditForm";
import { createCourse, deleteCourse, updateCourse } from "./actions";

export const instant = false;

export default async function CoursesPage() {
    await requireAdmin();

    const [courses, lessons] = await Promise.all([
        db.orm.public.Course.all(),
        db.orm.public.Lesson.all(),
    ]);

    const sortedCourses = [...courses].sort((a, b) =>
        a.title.localeCompare(b.title)
    );

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                <h1 className="text-3xl font-bold">Courses</h1>

                <section className="bg-white p-6 rounded-xl shadow">
                    <h2 className="text-xl font-bold mb-5">Add New Course</h2>

                    <form action={createCourse} className="space-y-4">
                        <div>
                            <label className="block mb-2">Course Title</label>

                            <input
                                type="text"
                                name="title"
                                required
                                placeholder="Example: JavaScript Basics"
                                className="w-full border rounded-lg p-3"
                            />
                        </div>

                        <div>
                            <label className="block mb-2">Description</label>

                            <textarea
                                name="description"
                                rows={3}
                                placeholder="Course description..."
                                className="w-full border rounded-lg p-3"
                            />
                        </div>

                        <button
                            type="submit"
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
                        >
                            Create Course
                        </button>
                    </form>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">
                        All Courses ({sortedCourses.length})
                    </h2>

                    {sortedCourses.length === 0 ? (
                        <p className="bg-white p-6 rounded-lg">
                            No courses found.
                        </p>
                    ) : (
                        <div className="grid gap-4">
                            {sortedCourses.map((course) => {
                                const lessonCount = lessons.filter(
                                    (l) => l.courseId === course.id
                                ).length;

                                return (
                                    <div
                                        key={course.id}
                                        className="bg-white p-5 rounded-lg shadow"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-4">
                                            <div>
                                                <h3 className="font-bold text-xl">
                                                    {course.title}
                                                </h3>

                                                <p className="text-gray-600 mt-1">
                                                    {course.description ||
                                                        "No description"}
                                                </p>

                                                <p className="text-xs text-gray-400 mt-1">
                                                    {lessonCount}{" "}
                                                    {lessonCount === 1
                                                        ? "lesson"
                                                        : "lessons"}{" "}
                                                    · {course.id}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-3">
                                                <Link
                                                    href={`/dashboard/courses/${course.id}/lessons`}
                                                    className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
                                                >
                                                    Manage Lessons
                                                </Link>

                                                <form
                                                    action={deleteCourse.bind(
                                                        null,
                                                        course.id
                                                    )}
                                                >
                                                    <ConfirmDeleteButton
                                                        confirmMessage={`Delete course "${course.title}" and all its lessons, exams, and enrollments?`}
                                                    />
                                                </form>
                                            </div>
                                        </div>

                                        <CourseEditForm
                                            action={updateCourse.bind(
                                                null,
                                                course.id
                                            )}
                                            initialTitle={course.title}
                                            initialDescription={
                                                course.description ?? ""
                                            }
                                        />
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
