"use server";

import { redirect } from "next/navigation";
import { requireAdmin } from "@/lib/guards";
import {
    type ActionState,
    createUserByRole,
    deleteUserByRole,
} from "@/lib/admin-users";

export async function createStudent(
    _prev: ActionState,
    formData: FormData
): Promise<ActionState> {
    await requireAdmin();

    const result = await createUserByRole("STUDENT", formData);
    if ("error" in result) {
        return { error: result.error };
    }

    redirect("/dashboard/students");
}

export async function deleteStudent(studentId: string) {
    await requireAdmin();
    await deleteUserByRole(studentId, "STUDENT");
    redirect("/dashboard/students");
}
