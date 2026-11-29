import Link from "next/link";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/guards";
import LessonExams from "@/app/dashboard/components/LessonExams";

export default async function LessonExamsPage({
  params,
}: {
  params: Promise<{ id: string; lessonId: string }>;
}) {
  await requireRole("ADMIN");
  const { id, lessonId } = await params;
  const lesson = await prisma.lesson.findFirst({
    where: { id: lessonId, courseId: id },
    include: { course: true },
  });
  if (!lesson) notFound();

  return (
    <div className="max-w-3xl space-y-4 p-6">
      <Link href={`/dashboard/courses/${id}/lessons`} className="text-sm text-gray-500 underline">
        ← {lesson.course.title} lessons
      </Link>
      <h1 className="text-2xl font-bold">Exams · {lesson.title}</h1>
      <LessonExams lessonId={lesson.id} />
    </div>
  );
}
