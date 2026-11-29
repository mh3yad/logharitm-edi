"use server";

import { auth } from "@/../auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";

export async function createCourse(formData: FormData) {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
        redirect("/login");
    }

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