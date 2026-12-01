import { auth } from "@/../auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/prisma";
import { assignCourse } from "./actions";

export const instant = false;

export default async function StudentDetailsPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
        redirect("/login");
    }

    const { id } = await params;

    const student = await db.orm.public.User
        .where({ id })
        .first();

    if (!student || student.role !== "STUDENT") {
        notFound();
    }

    const assignments = await db.orm.public.StudentCourse
        .where({ studentId: id })
        .all();

    const courses = await db.orm.public.Course.all();

    const attempts = await db.orm.public.QuizAttempt
        .where({ studentId: id })
        .all();

    const lessons = await db.orm.public.Lesson.all();

    const exams = await db.orm.public.Exam.all();

    const examAttempts = await db.orm.public.ExamAttempt
        .where({ studentId: id })
        .all();

    const examAssignments = (
        await db.orm.public.ExamAssignment
            .where({ studentId: id })
            .all()
    ).filter((assignment) => assignment.active);

    const assignedCourseIds = assignments.map(
        (assignment) => assignment.courseId
    );

    const availableCourses = courses.filter(
        (course) => !assignedCourseIds.includes(course.id)
    );

    const assignCourseAction = assignCourse.bind(null, id);

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-5xl mx-auto space-y-8">

                <section>
                    <h1 className="text-3xl font-bold mb-2">
                        {student.name}
                    </h1>

                    <p className="text-gray-600">
                        {student.email}
                    </p>
                </section>

                <section className="bg-white p-6 rounded-xl shadow">
                    <h2 className="text-xl font-bold mb-5">
                        Assign Course
                    </h2>

                    {availableCourses.length === 0 ? (
                        <p className="text-gray-600">
                            No available courses to assign.
                        </p>
                    ) : (
                        <form
                            action={assignCourseAction}
                            className="flex gap-3"
                        >
                            <select
                                name="courseId"
                                required
                                className="flex-1 border rounded-lg p-3"
                            >
                                <option value="">
                                    Select a course
                                </option>

                                {availableCourses.map((course) => (
                                    <option key={course.id} value={course.id}>
                                        {course.title}
                                    </option>
                                ))}
                            </select>

                            <button
                                type="submit"
                                className="bg-blue-600 text-white px-6 py-3 rounded-lg"
                            >
                                Assign
                            </button>
                        </form>
                    )}
                </section>

                <section className="bg-white p-6 rounded-xl shadow">
                    <h2 className="text-xl font-bold mb-4">
                        Assigned Courses ({assignments.length})
                    </h2>

                    {assignments.length === 0 ? (
                        <p className="text-gray-600">
                            No courses assigned yet.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {assignments.map((assignment) => {
                                const course = courses.find(
                                    (item) => item.id === assignment.courseId
                                );

                                return (
                                    <div
                                        key={assignment.courseId}
                                        className="border rounded-lg p-4"
                                    >
                                        <h3 className="font-bold">
                                            {course?.title || "Unknown course"}
                                        </h3>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
                
                <section className="bg-white p-6 rounded-xl shadow">
                    <h2 className="text-xl font-bold mb-4">
                        Quiz Results ({attempts.length})
                    </h2>

                    {attempts.length === 0 ? (
                        <p className="text-gray-600">
                            No quiz attempts yet.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {attempts.map((attempt) => {
                                const lesson = lessons.find(
                                    (item) => item.id === attempt.lessonId
                                );

                                const course = lesson
                                    ? courses.find(
                                        (item) => item.id === lesson.courseId
                                    )
                                    : undefined;

                                return (
                                    <div
                                        key={attempt.id}
                                        className="border rounded-lg p-4"
                                    >
                                        <h3 className="font-bold">
                                            {lesson?.title || "Unknown lesson"}
                                        </h3>

                                        <p className="text-gray-600">
                                            {course?.title || "Unknown course"}
                                        </p>

                                        <p className="mt-2 font-semibold">
                                            Score: {attempt.score} / {attempt.totalQuestions}
                                        </p>

                                        <p className="text-sm text-gray-500">
                                            Submitted:{" "}
                                            {new Date(attempt.submittedAt).toLocaleString()}
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                <section className="bg-white p-6 rounded-xl shadow">
                    <h2 className="text-xl font-bold mb-4">
                        Exams ({examAssignments.length})
                    </h2>

                    {examAssignments.length === 0 ? (
                        <p className="text-gray-600">
                            No exams assigned yet.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {examAssignments.map((assignment) => {
                                const exam = exams.find(
                                    (item) => item.id === assignment.examId
                                );

                                const attempt = examAttempts.find(
                                    (item) => item.examId === assignment.examId
                                );

                                const questions =
                                    (exam?.content as { questions?: unknown[] } | undefined)
                                        ?.questions?.length ?? 0;

                                return (
                                    <div
                                        key={assignment.examId}
                                        className="border rounded-lg p-4"
                                    >
                                        <a
                                            href={`/dashboard/exams/${assignment.examId}`}
                                            className="font-bold text-blue-600"
                                        >
                                            {exam?.title || "Unknown exam"}
                                        </a>

                                        <p className="mt-2 text-gray-600">
                                            {attempt?.status === "COMPLETED"
                                                ? `Completed · Score ${attempt.score} · ${attempt.correctCount} / ${questions} correct`
                                                : attempt && attempt.currentIndex > 0
                                                    ? `In progress (${attempt.currentIndex} / ${questions})`
                                                    : "Not started"}
                                        </p>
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