"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/guards";
import {
    type ActionState,
    createUserByRole,
    deleteUserByRole,
    linkParentToStudent,
    unlinkParentFromStudent,
    updateUserByRole,
} from "@/lib/admin-users";

export async function createParent(
    _prev: ActionState,
    formData: FormData
): Promise<ActionState> {
    await requireAdmin();

    const result = await createUserByRole("PARENT", formData);
    if ("error" in result) {
        return { error: result.error };
    }

    redirect("/dashboard/parents");
}

export async function updateParent(
    parentId: string,
    _prev: ActionState,
    formData: FormData
): Promise<ActionState> {
    await requireAdmin();

    const result = await updateUserByRole(parentId, "PARENT", formData);
    if (result.error) {
        return result;
    }

    redirect(`/dashboard/parents/${parentId}`);
}

export async function deleteParent(parentId: string) {
    await requireAdmin();
    await deleteUserByRole(parentId, "PARENT");
    redirect("/dashboard/parents");
}

export async function linkStudent(parentId: string, formData: FormData) {
    await requireAdmin();

    const studentId = formData.get("studentId")?.toString() ?? "";
    if (!studentId) {
        throw new Error("Please select a student");
    }

    await linkParentToStudent(parentId, studentId);
    redirect(`/dashboard/parents/${parentId}`);
}

export async function unlinkStudent(parentId: string, studentId: string) {
    await requireAdmin();
    await unlinkParentFromStudent(parentId, studentId);
    redirect(`/dashboard/parents/${parentId}`);
}
