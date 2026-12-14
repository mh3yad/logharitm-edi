import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { requireStudent } from "@/lib/guards";
import { getStudentExamData } from "@/lib/student-exams";
import LessonExamsList from "@/app/student/components/LessonExamsList";
import StudentNav from "@/app/student/components/StudentNav";
import LessonDeck from "./LessonDeck";

export const instant = false;

export default async function StudentLessonPage({
    params,
}: {
    params: Promise<{ id: string; lessonId: string }>;
}) {
    const user = await requireStudent();
    const { id, lessonId } = await params;

    const assignment = await db.orm.public.StudentCourse
        .where({
            studentId: user.id,
            courseId: id,
        })
        .first();

    if (!assignment) {
        redirect("/student");
    }

    const [lesson, examData, lessonExams] = await Promise.all([
        db.orm.public.Lesson
            .where({ id: lessonId, courseId: id, isPublished: true })
            .first(),
        getStudentExamData(user.id),
        db.orm.public.Exam.where({ lessonId }).all(),
    ]);

    if (!lesson) {
        notFound();
    }

    const activeAssignments = await db.orm.public.ExamAssignment
        .where({ studentId: user.id })
        .all();
    const hasLessonExams = lessonExams.some((exam) =>
        activeAssignments.some((a) => a.active && a.examId === exam.id)
    );

    const content = lesson.content as {
        title: string;
        description?: string;
        estimatedMinutes?: number;
        topics?: string[];
        sections: {
            title: string;
            emoji?: string;
            blocks: {
                type: string;
                [key: string]: unknown;
            }[];
        }[];
    };

    return (
        <div dir="rtl" className="min-h-screen">
            <StudentNav
                studentName={user.name}
                finishedCount={examData.finished.length}
                active="home"
            />

            <main className="max-w-4xl mx-auto p-6 sm:p-8 space-y-6">
                <Link
                    href={`/student/courses/${id}`}
                    className="mm-btn-ghost text-sm py-2 px-4"
                >
                    ← ارجع لدروس الكورس
                </Link>

                <LessonDeck
                    content={content}
                    youtubeUrl={lesson.youtubeUrl}
                    examsSlot={
                        hasLessonExams ? (
                            <LessonExamsList
                                studentId={user.id}
                                lessonId={lessonId}
                            />
                        ) : null
                    }
                />
            </main>
        </div>
    );
}
