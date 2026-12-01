"use server";

import { db } from "@/lib/prisma";
import { requireStudent } from "@/lib/guards";
import {
    examSchema,
    toPublic,
    summarize,
    type AnswerRecord,
} from "@/lib/exam-schema";
import { judge } from "@/lib/exam-scoring";

async function loadOwnedAttempt(attemptId: string, studentId: string) {
    const attempt = await db.orm.public.ExamAttempt
        .where({ id: attemptId })
        .first();

    if (!attempt || attempt.studentId !== studentId) {
        throw new Error("Attempt not found");
    }

    const exam = await db.orm.public.Exam
        .where({ id: attempt.examId })
        .first();

    if (!exam) {
        throw new Error("Exam not found");
    }

    const parsed = examSchema.safeParse(exam.content);

    if (!parsed.success) {
        throw new Error("Exam content is invalid");
    }

    return { attempt, content: parsed.data };
}

/** Create (or resume) the student's single attempt for an assigned exam. */
export async function startAttempt(examId: string) {
    const user = await requireStudent();

    const assignment = await db.orm.public.ExamAssignment
        .where({ examId, studentId: user.id })
        .first();

    if (!assignment || !assignment.active) {
        throw new Error("This exam is not assigned to you");
    }

    let attempt = await db.orm.public.ExamAttempt
        .where({ studentId: user.id, examId })
        .first();

    if (!attempt) {
        try {
            attempt = await db.orm.public.ExamAttempt.create({
                examId,
                studentId: user.id,
                status: "IN_PROGRESS",
                currentIndex: 0,
                questionStartedAt: null,
                score: 0,
                streak: 0,
                correctCount: 0,
                answers: [],
                submittedAt: null,
            });
        } catch {
            // Lost a race: the (studentId, examId) unique constraint rejected a duplicate.
            attempt = await db.orm.public.ExamAttempt
                .where({ studentId: user.id, examId })
                .first();
        }
    }

    if (!attempt || attempt.status === "COMPLETED") {
        throw new Error("You have already completed this exam");
    }

    return {
        attemptId: attempt.id,
        index: attempt.currentIndex,
        score: attempt.score,
        streak: attempt.streak,
        correct: attempt.correctCount,
    };
}

/**
 * Give the browser the CURRENT question (without its answer) and start the
 * server-side clock. Refreshing mid-question resumes with the remaining time.
 */
export async function beginQuestion(attemptId: string) {
    const user = await requireStudent();
    const { attempt, content } = await loadOwnedAttempt(attemptId, user.id);

    if (attempt.status !== "IN_PROGRESS") {
        throw new Error("Exam already finished");
    }

    const question = toPublic(content, attempt.currentIndex);

    let startedAt = attempt.questionStartedAt;

    if (!startedAt) {
        startedAt = new Date();

        await db.orm.public.ExamAttempt
            .where({ id: attempt.id })
            .update({ questionStartedAt: startedAt });
    }

    const elapsedMs = Date.now() - new Date(startedAt).getTime();

    return {
        question,
        index: attempt.currentIndex,
        total: content.questions.length,
        remainingMs: Math.max(0, question.timer * 1000 - elapsedMs),
    };
}

/** Score on the server. `choice` is the ORIGINAL option index, or -1 (timeout). */
export async function submitAnswer(attemptId: string, choice: number) {
    const user = await requireStudent();
    const { attempt, content } = await loadOwnedAttempt(attemptId, user.id);

    if (attempt.status !== "IN_PROGRESS") {
        throw new Error("Exam already finished");
    }

    const index = attempt.currentIndex;
    const question = content.questions[index];
    const timer = content.timers[question.type];

    const elapsedSec = attempt.questionStartedAt
        ? (Date.now() - new Date(attempt.questionStartedAt).getTime()) / 1000
        : timer + 999; // never started the clock → treated as a timeout

    const j = judge(question, choice, elapsedSec, timer, attempt.streak);

    const answers: AnswerRecord[] = [
        ...((attempt.answers as unknown as AnswerRecord[]) ?? []),
        { i: index, type: question.type, choice: j.pick, ok: j.ok, points: j.points },
    ];

    const finished = index === content.questions.length - 1;
    const score = attempt.score + j.points;
    const correct = attempt.correctCount + (j.ok ? 1 : 0);

    // currentIndex + status in the WHERE: a double click / replay matches no row.
    const updated = await db.orm.public.ExamAttempt
        .where({ id: attempt.id, currentIndex: index, status: "IN_PROGRESS" })
        .update({
            answers: JSON.parse(JSON.stringify(answers)),
            score,
            streak: j.streak,
            correctCount: correct,
            currentIndex: index + 1,
            questionStartedAt: null,
            status: finished ? "COMPLETED" : "IN_PROGRESS",
            submittedAt: finished ? new Date() : null,
        });

    if (updated === null) {
        throw new Error("This question was already answered");
    }

    return {
        ok: j.ok,
        timedOut: j.timedOut,
        correctIndex: j.right,
        explanation: question.explanation,
        points: j.points,
        bonus: j.bonus,
        score,
        streak: j.streak,
        correct,
        finished,
        byType: finished ? summarize(content, answers) : null,
    };
}
