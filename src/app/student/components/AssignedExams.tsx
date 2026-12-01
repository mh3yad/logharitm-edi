import Link from "next/link";
import { db } from "@/lib/prisma";

/** Student dashboard widget: every exam assigned to this student. */
export default async function AssignedExams({
    studentId,
}: {
    studentId: string;
}) {
    const assignments = (
        await db.orm.public.ExamAssignment.where({ studentId }).all()
    ).filter((a) => a.active);

    if (assignments.length === 0) return null;

    const exams = await db.orm.public.Exam.all();
    const lessons = await db.orm.public.Lesson.all();
    const courses = await db.orm.public.Course.all();
    const attempts = await db.orm.public.ExamAttempt
        .where({ studentId })
        .all();

    const mine = assignments
        .map((a) => exams.find((e) => e.id === a.examId))
        .filter((e): e is NonNullable<typeof e> => Boolean(e));

    return (
        <section dir="rtl" className="mt-10">
            <h2 className="text-xl font-semibold mb-4">الامتحانات</h2>

            <div className="grid gap-4 md:grid-cols-2">
                {mine.map((exam) => {
                    const lesson = lessons.find((l) => l.id === exam.lessonId);
                    const course = lesson
                        ? courses.find((c) => c.id === lesson.courseId)
                        : undefined;
                    const attempt = attempts.find((a) => a.examId === exam.id);

                    const status =
                        attempt?.status === "COMPLETED"
                            ? `✅ خلصت · ${attempt.score} نقطة`
                            : attempt && attempt.currentIndex > 0
                                ? "⏳ كمّل من حيث وقفت"
                                : "🚀 ابدأ الامتحان";

                    return (
                        <Link
                            key={exam.id}
                            href={`/student/exams/${exam.id}`}
                            className="bg-white p-6 rounded-xl shadow hover:shadow-md"
                        >
                            <h3 className="text-xl font-bold">🎮 {exam.title}</h3>

                            <p className="text-gray-600 mt-1 text-sm">
                                {course?.title} › {lesson?.title}
                            </p>

                            <p className="mt-3 text-sm font-medium">{status}</p>
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}
