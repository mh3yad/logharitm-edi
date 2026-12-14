"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import { lessonSchema, type LessonData } from "@/lib/lesson-schema";
import type { ActionState } from "@/lib/admin-users";

function stripQuizBlocks(raw: unknown): unknown {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
        return raw;
    }

    const obj = raw as Record<string, unknown>;
    if (!Array.isArray(obj.sections)) {
        return raw;
    }

    const sections = obj.sections
        .map((section) => {
            if (!section || typeof section !== "object" || Array.isArray(section)) {
                return section;
            }
            const sec = section as Record<string, unknown>;
            if (!Array.isArray(sec.blocks)) {
                return section;
            }
            const blocks = sec.blocks.filter(
                (block) =>
                    !(
                        block &&
                        typeof block === "object" &&
                        !Array.isArray(block) &&
                        (block as Record<string, unknown>).type === "quiz"
                    )
            );
            return { ...sec, blocks };
        })
        .filter((section) => {
            if (!section || typeof section !== "object" || Array.isArray(section)) {
                return true;
            }
            const blocks = (section as Record<string, unknown>).blocks;
            return !Array.isArray(blocks) || blocks.length > 0;
        });

    return { ...obj, sections };
}

function parseLessonJson(
    jsonContent: string
): { ok: true; data: LessonData } | { ok: false; error: string } {
    let parsedJson: unknown;

    try {
        parsedJson = JSON.parse(
            jsonContent
                .trim()
                .replace(/^```(?:json)?/i, "")
                .replace(/```$/, "")
                .trim()
        );
    } catch {
        return { ok: false, error: "Invalid JSON format." };
    }

    const cleaned = stripQuizBlocks(parsedJson);
    const validation = lessonSchema.safeParse(cleaned);
    if (!validation.success) {
        return {
            ok: false,
            error: validation.error.issues
                .slice(0, 5)
                .map(
                    (issue) =>
                        `${issue.path.join(".") || "root"}: ${issue.message}`
                )
                .join(" | "),
        };
    }

    return { ok: true, data: validation.data };
}

export async function createLesson(
    courseId: string,
    _prev: ActionState,
    formData: FormData
): Promise<ActionState> {
    await requireAdmin();

    const jsonContent = formData.get("content")?.toString() ?? "";
    const youtubeUrl = formData.get("youtubeUrl")?.toString().trim() || null;

    if (!jsonContent.trim()) {
        return { error: "Lesson JSON is required." };
    }

    const parsed = parseLessonJson(jsonContent);
    if (!parsed.ok) {
        return { error: parsed.error };
    }

    const course = await db.orm.public.Course.where({ id: courseId }).first();
    if (!course) {
        return { error: "Course not found." };
    }

    const existingLessons = await db.orm.public.Lesson
        .where({ courseId })
        .all();

    const nextOrder =
        existingLessons.length > 0
            ? Math.max(...existingLessons.map((lesson) => lesson.order)) + 1
            : 1;

    await db.orm.public.Lesson.create({
        courseId,
        title: parsed.data.title,
        order: nextOrder,
        youtubeUrl,
        content: JSON.parse(JSON.stringify(parsed.data)),
        isPublished: false,
    });

    redirect(`/dashboard/courses/${courseId}/lessons`);
}

export async function updateLesson(
    lessonId: string,
    courseId: string,
    _prev: ActionState,
    formData: FormData
): Promise<ActionState> {
    await requireAdmin();

    const lesson = await db.orm.public.Lesson
        .where({ id: lessonId, courseId })
        .first();

    if (!lesson) {
        return { error: "Lesson not found." };
    }

    const titleInput = formData.get("title")?.toString().trim() ?? "";
    const orderRaw = Number(formData.get("order")?.toString() ?? lesson.order);
    const youtubeUrl = formData.get("youtubeUrl")?.toString().trim() || null;
    const isPublished = formData.get("isPublished") === "on";
    const jsonContent = formData.get("content")?.toString() ?? "";

    if (!Number.isInteger(orderRaw) || orderRaw < 1) {
        return { error: "Order must be a positive integer." };
    }

    const parsed = parseLessonJson(jsonContent);
    if (!parsed.ok) {
        return { error: parsed.error };
    }

    if (orderRaw !== lesson.order) {
        const siblings = await db.orm.public.Lesson.where({ courseId }).all();
        if (siblings.some((s) => s.id !== lessonId && s.order === orderRaw)) {
            return {
                error: `Order ${orderRaw} is already used by another lesson in this course.`,
            };
        }
    }

    await db.orm.public.Lesson.where({ id: lessonId }).update({
        title: titleInput || parsed.data.title,
        order: orderRaw,
        youtubeUrl,
        isPublished,
        content: JSON.parse(JSON.stringify(parsed.data)),
    });

    redirect(`/dashboard/courses/${courseId}/lessons`);
}

export async function setLessonPublished(
    lessonId: string,
    courseId: string,
    isPublished: boolean
) {
    await requireAdmin();

    await db.orm.public.Lesson
        .where({ id: lessonId })
        .update({ isPublished });

    redirect(`/dashboard/courses/${courseId}/lessons`);
}

export async function deleteLesson(lessonId: string, courseId: string) {
    await requireAdmin();

    const existing = await db.orm.public.Lesson
        .where({ id: lessonId, courseId })
        .first();

    if (existing) {
        await db.orm.public.Lesson.where({ id: lessonId }).delete();
    }

    redirect(`/dashboard/courses/${courseId}/lessons`);
}
