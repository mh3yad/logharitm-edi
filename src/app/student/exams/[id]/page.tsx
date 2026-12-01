import { notFound } from "next/navigation";
import { Cairo } from "next/font/google";
import { db } from "@/lib/prisma";
import { requireStudent } from "@/lib/guards";
import { examSchema, summarize, type AnswerRecord } from "@/lib/exam-schema";
import ExamPlayer from "@/app/student/components/ExamPlayer";

export const instant = false;

const cairo = Cairo({
    subsets: ["arabic", "latin"],
    weight: ["400", "700", "900"],
    variable: "--font-cairo",
});

export default async function StudentExamPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    const user = await requireStudent();
    const { id } = await params;

    // Being assigned the exam is the permission to open it.
    let assignment;
    let exam;

    try {
        assignment = await db.orm.public.ExamAssignment
            .where({ examId: id, studentId: user.id })
            .first();

        exam = await db.orm.public.Exam.where({ id }).first();
    } catch {
        notFound();
    }

    if (!assignment || !assignment.active || !exam) {
        notFound();
    }

    const parsed = examSchema.safeParse(exam.content);

    if (!parsed.success) {
        notFound();
    }

    const content = parsed.data;

    const attempt = await db.orm.public.ExamAttempt
        .where({ studentId: user.id, examId: id })
        .first();

    const answers = (attempt?.answers as unknown as AnswerRecord[] | undefined) ?? [];

    return (
        <div className={cairo.variable}>
            <ExamPlayer
                examId={id}
                title={exam.title}
                name={user.name}
                backHref="/student"
                total={content.questions.length}
                initial={{
                    status: attempt
                        ? attempt.status === "COMPLETED"
                            ? "COMPLETED"
                            : "IN_PROGRESS"
                        : "NONE",
                    attemptId: attempt?.id ?? null,
                    index: attempt?.currentIndex ?? 0,
                    score: attempt?.score ?? 0,
                    streak: attempt?.streak ?? 0,
                    correct: attempt?.correctCount ?? 0,
                    byType: summarize(content, answers),
                }}
            />
        </div>
    );
}
