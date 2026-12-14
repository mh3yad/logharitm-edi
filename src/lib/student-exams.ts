import { db } from "@/lib/prisma";
import { countQuestions } from "@/lib/exam-schema";

export type StudentExamItem = {
    examId: string;
    title: string;
    courseTitle: string;
    lessonTitle: string;
    questionCount: number;
    status: "NONE" | "IN_PROGRESS" | "COMPLETED";
    score: number;
    correctCount: number;
    currentIndex: number;
    submittedAt: Date | null;
};

/** Loads active & completed exams for a student, split into pending and finished. */
export async function getStudentExamData(studentId: string) {
    const [rawAssignments, attempts, exams, lessons, courses] =
        await Promise.all([
            db.orm.public.ExamAssignment.where({ studentId }).all(),
            db.orm.public.ExamAttempt.where({ studentId }).all(),
            db.orm.public.Exam.all(),
            db.orm.public.Lesson.all(),
            db.orm.public.Course.all(),
        ]);

    const activeIds = new Set(
        rawAssignments.filter((a) => a.active).map((a) => a.examId)
    );
    const attemptByExam = new Map(attempts.map((a) => [a.examId, a]));
    const lessonById = new Map(lessons.map((l) => [l.id, l]));
    const courseById = new Map(courses.map((c) => [c.id, c]));

    const pending: StudentExamItem[] = [];
    const finished: StudentExamItem[] = [];

    for (const exam of exams) {
        const attempt = attemptByExam.get(exam.id);
        const isActive = activeIds.has(exam.id);
        const isCompleted = attempt?.status === "COMPLETED";

        if (!isActive && !isCompleted) continue;

        const lesson = lessonById.get(exam.lessonId);
        const course = lesson ? courseById.get(lesson.courseId) : undefined;

        const item: StudentExamItem = {
            examId: exam.id,
            title: exam.title,
            courseTitle: course?.title ?? "كورس البرمجة",
            lessonTitle: lesson?.title ?? "درس",
            questionCount: countQuestions(exam.content),
            status: isCompleted
                ? "COMPLETED"
                : attempt && attempt.currentIndex > 0
                  ? "IN_PROGRESS"
                  : "NONE",
            score: attempt?.score ?? 0,
            correctCount: attempt?.correctCount ?? 0,
            currentIndex: attempt?.currentIndex ?? 0,
            submittedAt: attempt?.submittedAt ?? null,
        };

        if (isCompleted) {
            finished.push(item);
        } else {
            pending.push(item);
        }
    }

    finished.sort(
        (a, b) =>
            new Date(b.submittedAt ?? 0).getTime() -
            new Date(a.submittedAt ?? 0).getTime()
    );

    const totalPoints = finished.reduce((sum, item) => sum + item.score, 0);

    return { pending, finished, totalPoints };
}
