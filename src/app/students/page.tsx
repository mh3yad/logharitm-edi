import { auth } from "@/../auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";

export const instant = false;

export default async function StudentDashboard() {
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

   
    const assignments = await db.orm.public.StudentCourse
        .where({ studentId: session.user.id })
        .all();

    const allCourses = await db.orm.public.Course.all();

    const courses = allCourses.filter((course) =>
        assignments.some(
            (assignment) => assignment.courseId === course.id
        )
    );

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-5xl mx-auto">

                <h1 className="text-3xl font-bold mb-2">
                    Welcome, {session.user.name}
                </h1>

                <p className="text-gray-600 mb-8">
                    My Courses ({courses.length})
                </p>

                {courses.length === 0 ? (
                    <p className="bg-white p-6 rounded-lg">
                        You are not enrolled in any courses yet.
                    </p>
                ) : (
                    <div className="grid md:grid-cols-2 gap-4">
                        {courses.map((course) => (
                            <div
                                key={course.id}
                                className="bg-white p-6 rounded-xl shadow"
                            >
                                <a
                                    href={`/student/courses/${course.id}`}
                                    className="text-xl font-bold text-blue-600 hover:underline"
                                >
                                    {course.title}
                                </a>

                                <p className="text-gray-600 mt-2">
                                    {course.description || "No description"}
                                </p>
                            </div>
                        ))}
                    </div>
                )}

            </div>
        </main>
    );
}