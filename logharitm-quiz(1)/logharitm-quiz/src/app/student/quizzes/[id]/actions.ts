"use server";

import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/guards";
import {
  quizSchema,
  correctIndex,
  optionsOf,
  toPublic,
  summarize,
  type AnswerRecord,
} from "@/lib/quiz-schema";

const GRACE_S = 2.5; // network slack on top of the question timer

async function ownedAttempt(attemptId: string, studentId: string) {
  const a = await prisma.quizAttempt.findUnique({
    where: { id: attemptId },
    include: { quiz: true },
  });
  if (!a || a.studentId !== studentId) throw new Error("Not found");
  return a;
}

/** Create (or resume) the student's single attempt for an assigned quiz. */
export async function startAttempt(quizId: string) {
  const user = await requireRole("STUDENT");
  const assigned = await prisma.quizAssignment.findUnique({
    where: { quizId_studentId: { quizId, studentId: user.id } },
  });
  if (!assigned) throw new Error("Quiz not assigned");

  const key = { studentId_quizId: { studentId: user.id, quizId } };
  let a = await prisma.quizAttempt.findUnique({ where: key });
  if (!a) {
    try {
      a = await prisma.quizAttempt.create({ data: { quizId, studentId: user.id } });
    } catch {
      a = await prisma.quizAttempt.findUnique({ where: key }); // lost a race → unique constraint
    }
  }
  if (!a || a.status === "COMPLETED") throw new Error("Already completed");
  return {
    attemptId: a.id,
    index: a.currentIndex,
    score: a.score,
    streak: a.streak,
    correct: a.correctCount,
  };
}

/**
 * Hand the browser the current question (without its answer) and start the
 * server-side clock. Refreshing mid-question resumes with the remaining time.
 */
export async function beginQuestion(attemptId: string) {
  const user = await requireRole("STUDENT");
  let a = await ownedAttempt(attemptId, user.id);
  if (a.status !== "IN_PROGRESS") throw new Error("Finished");

  const content = quizSchema.parse(a.quiz.content);
  const question = toPublic(content, a.currentIndex);

  if (!a.questionStartedAt) {
    await prisma.quizAttempt.updateMany({
      where: { id: a.id, questionStartedAt: null },
      data: { questionStartedAt: new Date() },
    });
    a = await ownedAttempt(attemptId, user.id);
  }
  const elapsed = Date.now() - (a.questionStartedAt as Date).getTime();
  return {
    question,
    index: a.currentIndex,
    total: content.questions.length,
    remainingMs: Math.max(0, question.timer * 1000 - elapsed),
  };
}

/** Score on the server. `choice` is the ORIGINAL option index, or -1 (timeout). */
export async function submitAnswer(attemptId: string, choice: number) {
  const user = await requireRole("STUDENT");
  const a = await ownedAttempt(attemptId, user.id);
  if (a.status !== "IN_PROGRESS") throw new Error("Finished");

  const content = quizSchema.parse(a.quiz.content);
  const idx = a.currentIndex;
  const q = content.questions[idx];
  const timer = content.timers[q.type];
  const elapsed = a.questionStartedAt
    ? (Date.now() - a.questionStartedAt.getTime()) / 1000
    : timer + 999;

  let pick = Number.isInteger(choice) ? choice : -1;
  if (pick < 0 || pick >= optionsOf(q).length || elapsed > timer + GRACE_S) pick = -1;

  const right = correctIndex(q);
  const ok = pick === right;
  const streak = ok ? a.streak + 1 : 0;
  const bonus = ok && streak > 1 ? Math.min(streak - 1, 5) * 100 : 0;
  const points = ok ? Math.round(1000 * (1 - Math.min(elapsed / timer, 1) / 2)) + bonus : 0;

  const answers = [
    ...((a.answers as unknown as AnswerRecord[]) ?? []),
    { i: idx, type: q.type, choice: pick, ok, points } satisfies AnswerRecord,
  ];
  const finished = idx === content.questions.length - 1;

  // `currentIndex: idx` in the WHERE makes a double-click / replay a no-op.
  const res = await prisma.quizAttempt.updateMany({
    where: { id: a.id, currentIndex: idx, status: "IN_PROGRESS" },
    data: {
      answers: JSON.parse(JSON.stringify(answers)),
      score: { increment: points },
      streak,
      correctCount: { increment: ok ? 1 : 0 },
      currentIndex: idx + 1,
      questionStartedAt: null,
      status: finished ? "COMPLETED" : "IN_PROGRESS",
      submittedAt: finished ? new Date() : null,
    },
  });
  if (res.count !== 1) throw new Error("Already answered");

  return {
    ok,
    timedOut: pick === -1,
    correctIndex: right,
    explanation: q.explanation,
    points,
    bonus,
    score: a.score + points,
    streak,
    correct: a.correctCount + (ok ? 1 : 0),
    finished,
    byType: finished ? summarize(content, answers) : null,
  };
}
