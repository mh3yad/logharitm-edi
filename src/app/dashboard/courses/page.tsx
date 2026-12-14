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
        <main className="min-h-screen p-6 sm:p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                <h1 className="text-3xl font-extrabold text-[var(--mm-ink)]">
                    Courses
                </h1>

                <section className="mm-card p-6">
                    <h2 className="text-xl font-extrabold mb-5">Add New Course</h2>

                    <form action={createCourse} className="space-y-4">
                        <div>
                            <label className="block mb-2 font-bold text-sm text-[var(--mm-body-text)]">
                                Course Title
                            </label>

                            <input
                                type="text"
                                name="title"
                                required
                                placeholder="Example: JavaScript Basics"
                                className="mm-input"
                            />
                        </div>

                        <div>
                            <label className="block mb-2 font-bold text-sm text-[var(--mm-body-text)]">
                                Description
                            </label>

                            <textarea
                                name="description"
                                rows={3}
                                placeholder="Course description..."
                                className="mm-input"
                            />
                        </div>

                        <button
                            type="submit"
                            className="mm-btn-primary text-sm"
                        >
                            Create Course
                        </button>
                    </form>
                </section>

                <section>
                    <h2 className="text-xl font-extrabold mb-4">
                        All Courses ({sortedCourses.length})
                    </h2>

                    {sortedCourses.length === 0 ? (
                        <p className="mm-card p-6 text-[var(--mm-muted)]">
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
                                        className="mm-card p-5"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-4">
                                            <div>
                                                <h3 className="font-extrabold text-xl text-[var(--mm-ink)]">
                                                    {course.title}
                                                </h3>

                                                <p className="text-[var(--mm-body-text)] mt-1">
                                                    {course.description ||
                                                        "No description"}
                                                </p>

                                                <p className="text-xs text-[var(--mm-muted)] mt-1">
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
                                                    className="mm-btn-secondary text-sm py-2 px-4"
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
