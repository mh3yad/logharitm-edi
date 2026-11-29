import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/guards";
import QuizForm from "../QuizForm";

export default async function NewQuizPage({
  searchParams,
}: {
  searchParams: Promise<{ lessonId?: string }>;
}) {
  await requireRole("ADMIN");
  const { lessonId } = await searchParams;
  const lessons = await prisma.lesson.findMany({
    orderBy: [{ courseId: "asc" }, { order: "asc" }],
    include: { course: true },
  });
  return (
    <div className="max-w-3xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">New exam</h1>
      <QuizForm
        defaultLessonId={lessonId}
        lessons={lessons.map((l) => ({ id: l.id, label: `${l.course.title} › ${l.title}` }))}
      />
    </div>
  );
}
