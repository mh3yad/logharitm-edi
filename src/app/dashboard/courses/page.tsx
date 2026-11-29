import { auth } from "@/../auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { createCourse } from "./actions";

export const instant = false;

export default async function CoursesPage() {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
        redirect("/login");
    }

    const courses = await db.orm.public.Course.all();

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-5xl mx-auto space-y-8">

                <h1 className="text-3xl font-bold">
                    Courses
                </h1>

                <section className="bg-white p-6 rounded-xl shadow">
                    <h2 className="text-xl font-bold mb-5">
                        Add New Course
                    </h2>

                    <form action={createCourse} className="space-y-4">

                        <div>
                            <label className="block mb-2">
                                Course Title
                            </label>

                            <input
                                type="text"
                                name="title"
                                required
                                placeholder="Example: JavaScript Basics"
                                className="w-full border rounded-lg p-3"
                            />
                        </div>

                        <div>
                            <label className="block mb-2">
                                Description
                            </label>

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
                        All Courses ({courses.length})
                    </h2>

                    {courses.length === 0 ? (
                        <p className="bg-white p-6 rounded-lg">
                            No courses found.
                        </p>
                    ) : (
                        <div className="grid gap-4">
                            {courses.map((course) => (
                                <div
                                    key={course.id}
                                    className="bg-white p-5 rounded-lg shadow"
                                >
                                    <div className="border rounded-lg p-4">
                                        <h3 className="font-bold text-lg mb-3">
                                            {course.title}
                                        </h3>

                                        <a
                                            href={`/dashboard/courses/${course.id}/lessons`}
                                            className="inline-block bg-blue-600 text-white px-4 py-2 rounded-lg"
                                        >
                                            Manage Lessons
                                        </a>
                                    </div>
                                    <h3 className="text-xl font-bold">
                                        {course.id}
                                    </h3>

                                    <p className="text-gray-600 mt-2">
                                        {course.description || "No description"}
                                    </p>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

            </div>
        </main>
    );
}