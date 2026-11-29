import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/guards";
import { quizSchema, summarize, type AnswerRecord } from "@/lib/quiz-schema";
import QuizPlayer from "@/app/student/components/QuizPlayer";

export default async function StudentQuizPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireRole("STUDENT");
  const { id } = await params;

  // Being assigned the quiz is the permission to open it.
  const assignment = await prisma.quizAssignment.findUnique({
    where: { quizId_studentId: { quizId: id, studentId: user.id } },
    include: { quiz: true },
  });
  if (!assignment) notFound();

  const parsed = quizSchema.safeParse(assignment.quiz.content);
  if (!parsed.success) notFound();
  const content = parsed.data;

  const attempt = await prisma.quizAttempt.findUnique({
    where: { studentId_quizId: { studentId: user.id, quizId: id } },
  });
  const answers = (attempt?.answers as unknown as AnswerRecord[] | undefined) ?? [];

  return (
    <QuizPlayer
      quizId={id}
      title={assignment.quiz.title}
      name={user.name}
      backHref="/student" // ← change to your student dashboard route
      total={content.questions.length}
      initial={{
        status: attempt ? attempt.status : "NONE",
        attemptId: attempt?.id ?? null,
        index: attempt?.currentIndex ?? 0,
        score: attempt?.score ?? 0,
        streak: attempt?.streak ?? 0,
        correct: attempt?.correctCount ?? 0,
        byType: summarize(content, answers),
      }}
    />
  );
}
