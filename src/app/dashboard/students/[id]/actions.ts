"use server";

import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import {
    type ActionState,
    deleteUserByRole,
    linkParentToStudent,
    unlinkParentFromStudent,
    updateUserByRole,
} from "@/lib/admin-users";

export async function updateStudent(
    studentId: string,
    _prev: ActionState,
    formData: FormData
): Promise<ActionState> {
    await requireAdmin();

    const result = await updateUserByRole(studentId, "STUDENT", formData);
    if (result.error) {
        return result;
    }

    redirect(`/dashboard/students/${studentId}`);
}

export async function deleteStudentFromDetail(studentId: string) {
    await requireAdmin();
    await deleteUserByRole(studentId, "STUDENT");
    redirect("/dashboard/students");
}

export async function assignCourse(
    studentId: string,
    formData: FormData
) {
    await requireAdmin();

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

    const existing = await db.orm.public.StudentCourse
        .where({ studentId, courseId })
        .first();

    if (!existing) {
        await db.orm.public.StudentCourse.create({
            studentId,
            courseId,
        });
    }

    redirect(`/dashboard/students/${studentId}`);
}

export async function unassignCourse(studentId: string, courseId: string) {
    await requireAdmin();

    const existing = await db.orm.public.StudentCourse
        .where({ studentId, courseId })
        .first();

    if (existing) {
        await db.orm.public.StudentCourse
            .where({ studentId, courseId })
            .delete();
    }

    redirect(`/dashboard/students/${studentId}`);
}

export async function linkParent(studentId: string, formData: FormData) {
    await requireAdmin();

    const parentId = formData.get("parentId")?.toString() ?? "";
    if (!parentId) {
        throw new Error("Please select a parent");
    }

    await linkParentToStudent(parentId, studentId);
    redirect(`/dashboard/students/${studentId}`);
}

export async function unlinkParent(studentId: string, parentId: string) {
    await requireAdmin();
    await unlinkParentFromStudent(parentId, studentId);
    redirect(`/dashboard/students/${studentId}`);
}
