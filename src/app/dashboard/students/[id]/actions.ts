"use server";

import { auth } from "@/../auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";

export async function assignCourse(
    studentId: string,
    formData: FormData
) {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
        redirect("/login");
    }

    const courseId = formData.get("courseId")?.toString();

    if (!courseId) {
        throw new Error("Please select a course");
    }

    const course = await db.orm.public.Course
        .where({ id: courseId })
        .first();

    if (!course) {
        throw new Error("Course not found");
    }

    await db.orm.public.StudentCourse.create({
        studentId,
        courseId,
    });

    redirect(`/dashboard/students/${studentId}`);
}