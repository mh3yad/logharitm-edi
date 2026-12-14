"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import { parseExamJson } from "@/lib/exam-schema";

export async function createExam(
    _prev: { error?: string },
    formData: FormData
): Promise<{ error?: string }> {
    await requireAdmin();

    const lessonId = formData.get("lessonId")?.toString() ?? "";
    const titleInput = formData.get("title")?.toString().trim() ?? "";
    const dueAtRaw = formData.get("dueAt")?.toString().trim() ?? "";
    const json = formData.get("json")?.toString() ?? "";

    if (!lessonId) {
        return { error: "Choose a lesson." };
    }

    let lesson;

    try {
        lesson = await db.orm.public.Lesson.where({ id: lessonId }).first();
    } catch {
        lesson = null;
    }

    if (!lesson) {
        return { error: "Lesson not found." };
    }

    const parsed = parseExamJson(json);

    if (!parsed.ok) {
        return { error: parsed.error };
    }

    const dueAt = dueAtRaw ? new Date(dueAtRaw) : undefined;
    if (dueAt && Number.isNaN(dueAt.getTime())) {
        return { error: "Invalid due date." };
    }

    const exam = await db.orm.public.Exam.create({
        lessonId,
        title: titleInput || parsed.data.title || lesson.title,
        content: JSON.parse(JSON.stringify(parsed.data)),
        ...(dueAt ? { dueAt } : {}),
    });

    redirect(`/dashboard/exams/${exam.id}`);
}

export async function updateExam(
    examId: string,
    _prev: { error?: string },
    formData: FormData
): Promise<{ error?: string }> {
    await requireAdmin();

    const exam = await db.orm.public.Exam.where({ id: examId }).first();
    if (!exam) {
        return { error: "Exam not found." };
    }

    const lessonId = formData.get("lessonId")?.toString() ?? "";
    const titleInput = formData.get("title")?.toString().trim() ?? "";
    const dueAtRaw = formData.get("dueAt")?.toString().trim() ?? "";
    const json = formData.get("json")?.toString() ?? "";

    if (!lessonId) {
        return { error: "Choose a lesson." };
    }

    const lesson = await db.orm.public.Lesson.where({ id: lessonId }).first();
    if (!lesson) {
        return { error: "Lesson not found." };
    }

    const parsed = parseExamJson(json);
    if (!parsed.ok) {
        return { error: parsed.error };
    }

    const dueAt = dueAtRaw ? new Date(dueAtRaw) : undefined;
    if (dueAt && Number.isNaN(dueAt.getTime())) {
        return { error: "Invalid due date." };
    }

    await db.orm.public.Exam.where({ id: examId }).update({
        lessonId,
        title: titleInput || parsed.data.title || lesson.title,
        content: JSON.parse(JSON.stringify(parsed.data)),
        ...(dueAt ? { dueAt } : {}),
    });

    redirect(`/dashboard/exams/${examId}`);
}

export async function deleteExam(examId: string) {
    await requireAdmin();

    const existing = await db.orm.public.Exam.where({ id: examId }).first();
    if (existing) {
        await db.orm.public.Exam.where({ id: examId }).delete();
    }

    redirect("/dashboard/exams");
}

/** Saves the exact set of students ticked in the table (assign + unassign). */
export async function saveAssignments(examId: string, formData: FormData) {
    await requireAdmin();

    const wanted = new Set(formData.getAll("studentIds").map(String));

    const users = await db.orm.public.User.all();
    const studentIds = new Set(
        users.filter((u) => u.role === "STUDENT").map((u) => u.id)
    );

    const existing = await db.orm.public.ExamAssignment
        .where({ examId })
        .all();

    for (const studentId of wanted) {
        if (!studentIds.has(studentId)) continue;

        const row = existing.find((a) => a.studentId === studentId);

        if (!row) {
            await db.orm.public.ExamAssignment.create({
                examId,
                studentId,
                active: true,
            });
        } else if (!row.active) {
            await db.orm.public.ExamAssignment
                .where({ examId, studentId })
                .update({ active: true });
        }
    }

    for (const row of existing) {
        if (row.active && !wanted.has(row.studentId)) {
            await db.orm.public.ExamAssignment
                .where({ examId, studentId: row.studentId })
                .update({ active: false });
        }
    }

    redirect(`/dashboard/exams/${examId}`);
}

/** Assign the exam to every student enrolled in the exam's course. */
export async function assignCourseStudents(examId: string) {
    await requireAdmin();

    const exam = await db.orm.public.Exam.where({ id: examId }).first();

    if (!exam) {
        throw new Error("Exam not found");
    }

    const lesson = await db.orm.public.Lesson
        .where({ id: exam.lessonId })
        .first();

    if (!lesson) {
        throw new Error("Lesson not found");
    }

    const enrolled = await db.orm.public.StudentCourse
        .where({ courseId: lesson.courseId })
        .all();

    const existing = await db.orm.public.ExamAssignment
        .where({ examId })
        .all();

    for (const { studentId } of enrolled) {
        const row = existing.find((a) => a.studentId === studentId);

        if (!row) {
            await db.orm.public.ExamAssignment.create({
                examId,
                studentId,
                active: true,
            });
        } else if (!row.active) {
            await db.orm.public.ExamAssignment
                .where({ examId, studentId })
                .update({ active: true });
        }
    }

    redirect(`/dashboard/exams/${examId}`);
}

/** Lets a student take the exam again (puts their attempt back to the start). */
export async function resetAttempt(attemptId: string, examId: string) {
    await requireAdmin();

    await db.orm.public.ExamAttempt
        .where({ id: attemptId })
        .update({
            status: "IN_PROGRESS",
            currentIndex: 0,
            questionStartedAt: null,
            score: 0,
            streak: 0,
            correctCount: 0,
            answers: [],
            submittedAt: null,
        });

    redirect(`/dashboard/exams/${examId}`);
}
