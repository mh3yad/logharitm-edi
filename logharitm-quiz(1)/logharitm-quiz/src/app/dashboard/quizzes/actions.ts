"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { requireRole } from "@/lib/guards";
import { parseQuizJson } from "@/lib/quiz-schema";

export async function createQuiz(
  _prev: { error?: string },
  formData: FormData,
): Promise<{ error?: string }> {
  await requireRole("ADMIN");
  const lessonId = String(formData.get("lessonId") ?? "");
  const titleInput = String(formData.get("title") ?? "").trim();
  const json = String(formData.get("json") ?? "");

  if (!lessonId) return { error: "Choose a lesson." };
  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId } });
  if (!lesson) return { error: "Lesson not found." };

  const parsed = parseQuizJson(json);
  if (!parsed.ok) return { error: parsed.error };

  const quiz = await prisma.quiz.create({
    data: {
      title: titleInput || parsed.data.title || lesson.title,
      lessonId,
      content: JSON.parse(JSON.stringify(parsed.data)),
    },
  });
  revalidatePath("/dashboard/quizzes");
  redirect(`/dashboard/quizzes/${quiz.id}`);
}

/** Saves the exact set of students ticked in the table. */
export async function saveAssignments(quizId: string, formData: FormData) {
  await requireRole("ADMIN");
  const wanted = formData.getAll("studentIds").map(String);
  const students = await prisma.user.findMany({
    where: { id: { in: wanted }, role: "STUDENT" },
    select: { id: true },
  });
  const ids = students.map((s) => s.id);
  await prisma.$transaction([
    prisma.quizAssignment.deleteMany({ where: { quizId, studentId: { notIn: ids } } }),
    prisma.quizAssignment.createMany({
      data: ids.map((studentId) => ({ quizId, studentId })),
      skipDuplicates: true,
    }),
  ]);
  revalidatePath(`/dashboard/quizzes/${quizId}`);
}

/** Assign to every student enrolled in the quiz's course. */
export async function assignCourseStudents(quizId: string) {
  await requireRole("ADMIN");
  const quiz = await prisma.quiz.findUnique({
    where: { id: quizId },
    include: { lesson: true },
  });
  if (!quiz) return;
  const enrolled = await prisma.studentCourse.findMany({
    where: { courseId: quiz.lesson.courseId },
    select: { studentId: true },
  });
  await prisma.quizAssignment.createMany({
    data: enrolled.map((e) => ({ quizId, studentId: e.studentId })),
    skipDuplicates: true,
  });
  revalidatePath(`/dashboard/quizzes/${quizId}`);
}

/** Lets a student take the quiz again (deletes their attempt). */
export async function resetAttempt(attemptId: string, quizId: string) {
  await requireRole("ADMIN");
  await prisma.quizAttempt.delete({ where: { id: attemptId } }).catch(() => {});
  revalidatePath(`/dashboard/quizzes/${quizId}`);
}

export async function deleteQuiz(quizId: string) {
  await requireRole("ADMIN");
  await prisma.quiz.delete({ where: { id: quizId } }).catch(() => {});
  revalidatePath("/dashboard/quizzes");
  redirect("/dashboard/quizzes");
}
