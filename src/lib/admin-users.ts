import bcrypt from "bcryptjs";
import { db } from "@/lib/prisma";

export type ManagedRole = "STUDENT" | "PARENT";
export type ActionState = { error?: string };

export async function createUserByRole(
    role: ManagedRole,
    formData: FormData
): Promise<{ error: string } | { id: string }> {
    const name = formData.get("name")?.toString().trim() ?? "";
    const email = formData.get("email")?.toString().trim().toLowerCase() ?? "";
    const password = formData.get("password")?.toString() ?? "";

    if (!name || !email || !password) {
        return { error: "Name, email, and password are required." };
    }

    if (password.length < 6) {
        return { error: "Password must be at least 6 characters." };
    }

    const existing = await db.orm.public.User.where({ email }).first();
    if (existing) {
        return { error: "Email already exists." };
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const created = await db.orm.public.User.create({
        name,
        email,
        passwordHash,
        role,
    });

    return { id: created.id };
}

export async function updateUserByRole(
    id: string,
    role: ManagedRole,
    formData: FormData
): Promise<ActionState> {
    const user = await db.orm.public.User.where({ id }).first();
    if (!user || user.role !== role) {
        return { error: `${role === "STUDENT" ? "Student" : "Parent"} not found.` };
    }

    const name = formData.get("name")?.toString().trim() ?? "";
    const email = formData.get("email")?.toString().trim().toLowerCase() ?? "";
    const password = formData.get("password")?.toString() ?? "";

    if (!name || !email) {
        return { error: "Name and email are required." };
    }

    if (email !== user.email) {
        const conflict = await db.orm.public.User.where({ email }).first();
        if (conflict) {
            return { error: "Another account already uses this email." };
        }
    }

    if (password && password.length < 6) {
        return { error: "New password must be at least 6 characters." };
    }

    const updateData: {
        name: string;
        email: string;
        passwordHash?: string;
    } = { name, email };

    if (password) {
        updateData.passwordHash = await bcrypt.hash(password, 12);
    }

    await db.orm.public.User.where({ id }).update(updateData);
    return {};
}

export async function deleteUserByRole(id: string, role: ManagedRole) {
    const user = await db.orm.public.User.where({ id }).first();
    if (!user || user.role !== role) {
        return;
    }

    await db.orm.public.User.where({ id }).delete();
}

export async function linkParentToStudent(parentId: string, studentId: string) {
    const [parent, student] = await Promise.all([
        db.orm.public.User.where({ id: parentId }).first(),
        db.orm.public.User.where({ id: studentId }).first(),
    ]);

    if (!parent || parent.role !== "PARENT") {
        throw new Error("Parent not found");
    }

    if (!student || student.role !== "STUDENT") {
        throw new Error("Student not found");
    }

    const existing = await db.orm.public.ParentStudent.where({
        parentId,
        studentId,
    }).first();

    if (!existing) {
        await db.orm.public.ParentStudent.create({
            parentId,
            studentId,
        });
    }
}

export async function unlinkParentFromStudent(
    parentId: string,
    studentId: string
) {
    const existing = await db.orm.public.ParentStudent.where({
        parentId,
        studentId,
    }).first();

    if (existing) {
        await db.orm.public.ParentStudent.where({
            parentId,
            studentId,
        }).delete();
    }
}
