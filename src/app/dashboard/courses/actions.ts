"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import type { ActionState } from "@/lib/admin-users";

export async function createCourse(formData: FormData) {
    await requireAdmin();

    const title = formData.get("title")?.toString().trim();
    const description = formData.get("description")?.toString().trim();

    if (!title) {
        throw new Error("Course title is required");
    }

    await db.orm.public.Course.create({
        title,
        description: description || null,
    });

    redirect("/dashboard/courses");
}

export async function updateCourse(
    courseId: string,
    _prev: ActionState,
    formData: FormData
): Promise<ActionState> {
    await requireAdmin();

    const title = formData.get("title")?.toString().trim() ?? "";
    const description = formData.get("description")?.toString().trim() ?? "";

    if (!title) {
        return { error: "Course title is required." };
    }

    const existing = await db.orm.public.Course.where({ id: courseId }).first();
    if (!existing) {
        return { error: "Course not found." };
    }

    await db.orm.public.Course.where({ id: courseId }).update({
        title,
        description: description || null,
    });

    redirect("/dashboard/courses");
}

export async function deleteCourse(courseId: string) {
    await requireAdmin();

    const existing = await db.orm.public.Course.where({ id: courseId }).first();
    if (existing) {
        await db.orm.public.Course.where({ id: courseId }).delete();
    }

    redirect("/dashboard/courses");
}
