import { auth } from "@/../auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";

export const instant = false;

export default async function QuizResultsPage({
    searchParams,
}: {
    searchParams: Promise<{ studentId?: string }>;
}) {
    const session = await auth();
    const { studentId } = await searchParams;

    if (!session?.user || session.user.role !== "ADMIN") {
        redirect("/login");
    }

    const attempts = await db.orm.public.QuizAttempt.all();
    const students = await db.orm.public.User.all();
    const lessons = await db.orm.public.Lesson.all();
    const courses = await db.orm.public.Course.all();

    const filteredAttempts = studentId
        ? attempts.filter((attempt) => attempt.studentId === studentId)
        : attempts;

    const sortedAttempts = [...filteredAttempts].sort(
        (a, b) =>
            new Date(b.submittedAt).getTime() -
            new Date(a.submittedAt).getTime()
    );

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-6xl mx-auto space-y-6">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <h1 className="text-3xl font-bold">
                        All Quiz Results
                    </h1>

                    <form method="GET">
                        <select
                            name="studentId"
                            defaultValue={studentId || ""}
                            className="border rounded-lg p-3 bg-white"
                        >
                            <option value="">All Students</option>

                            {students
                                .filter((student) => student.role === "STUDENT")
                                .map((student) => (
                                    <option key={student.id} value={student.id}>
                                        {student.name}
                                    </option>
                                ))}
                        </select>

                        <button
                            type="submit"
                            className="ml-2 bg-blue-600 text-white px-4 py-3 rounded-lg"
                        >
                            Filter
                        </button>
                    </form>
                </div>

                <section className="bg-white rounded-xl shadow overflow-hidden">
                    {sortedAttempts.length === 0 ? (
                        <p className="p-6 text-gray-600">
                            No quiz attempts yet.
                        </p>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th className="p-4">Student</th>
                                        <th className="p-4">Course</th>
                                        <th className="p-4">Lesson</th>
                                        <th className="p-4">Score</th>
                                        <th className="p-4">Submitted</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {sortedAttempts.map((attempt) => {
                                        const student = students.find(
                                            (item) => item.id === attempt.studentId
                                        );

                                        const lesson = lessons.find(
                                            (item) => item.id === attempt.lessonId
                                        );

                                        const course = lesson
                                            ? courses.find(
                                                (item) => item.id === lesson.courseId
                                            )
                                            : undefined;

                                        return (
                                            <tr
                                                key={attempt.id}
                                                className="border-t"
                                            >
                                                <td className="p-4">
                                                    {student?.name || "Unknown"}
                                                </td>

                                                <td className="p-4">
                                                    {course?.title || "Unknown"}
                                                </td>

                                                <td className="p-4">
                                                    {lesson?.title || "Unknown"}
                                                </td>

                                                <td className="p-4 font-semibold">
                                                    {attempt.score} / {attempt.totalQuestions}
                                                </td>

                                                <td className="p-4 text-sm text-gray-600">
                                                    {new Date(
                                                        attempt.submittedAt
                                                    ).toLocaleString()}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}