"use server";

import { auth } from "@/../auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { lessonSchema } from "@/lib/lesson-schema";

export async function createLesson(
    courseId: string,
    formData: FormData
) {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
        redirect("/login");
    }

    const jsonContent = formData.get("content")?.toString();

    if (!jsonContent) {
        throw new Error("Lesson JSON is required");
    }

    let parsedJson;

    try {
        parsedJson = JSON.parse(jsonContent);
    } catch {
        throw new Error("Invalid JSON format");
    }

    const validation = lessonSchema.safeParse(parsedJson);

    if (!validation.success) {
        throw new Error(
            validation.error.issues
                .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
                .join("\n")
        );
    }

    const course = await db.orm.public.Course
        .where({ id: courseId })
        .first();

    if (!course) {
        throw new Error("Course not found");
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
        title: validation.data.title,
        order: nextOrder,
        content: JSON.parse(JSON.stringify(validation.data)),
        isPublished: false,
    });

    redirect(`/dashboard/courses/${courseId}/lessons`);
}

export async function publishLesson(lessonId: string, courseId: string) {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
        redirect("/login");
    }

    await db.orm.public.Lesson
        .where({ id: lessonId })
        .update({ isPublished: true });

    redirect(`/dashboard/courses/${courseId}/lessons`);
}