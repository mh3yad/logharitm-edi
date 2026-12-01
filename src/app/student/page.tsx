import { auth } from "@/../auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import AssignedExams from "@/app/student/components/AssignedExams";

export const instant = false;

export default async function StudentDashboard() {
    const session = await auth();

    if (!session?.user) redirect("/login");

    if (session.user.role !== "STUDENT") {
        redirect("/dashboard");
    }

    const assignments = await db.orm.public.StudentCourse
        .where({ studentId: session.user.id })
        .all();

    const allCourses = await db.orm.public.Course.all();

    const courses = allCourses.filter((course) =>
        assignments.some((assignment) => assignment.courseId === course.id)
    );

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-5xl mx-auto">
                <h1 className="text-3xl font-bold mb-6">
                    Welcome, {session.user.name}
                </h1>

                <h2 className="text-xl font-semibold mb-4">
                    My Courses
                </h2>

                {courses.length === 0 ? (
                    <p>No courses assigned yet.</p>
                ) : (
                    <div className="grid gap-4 md:grid-cols-2">
                        {courses.map((course) => (
                            <a
                                key={course.id}
                                href={`/student/courses/${course.id}`}
                                className="bg-white p-6 rounded-xl shadow hover:shadow-md"
                            >
                                <h3 className="text-xl font-bold">
                                    {course.title}
                                </h3>
                                <p className="text-gray-600 mt-2">
                                    {course.description}
                                </p>
                            </a>
                        ))}
                    </div>
                )}

                <AssignedExams studentId={session.user.id as string} />
            </div>
        </main>
    );
}