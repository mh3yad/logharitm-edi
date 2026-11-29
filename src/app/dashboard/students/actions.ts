"use server";

import { auth } from "@/../auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function createStudent(formData: FormData) {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
        redirect("/login");
    }

    const name = formData.get("name")?.toString().trim();
    const email = formData.get("email")?.toString().trim().toLowerCase();
    const password = formData.get("password")?.toString();

    if (!name || !email || !password) {
        throw new Error("All fields are required");
    }

    if (password.length < 6) {
        throw new Error("Password must be at least 6 characters");
    }

    const existingUser = await db.orm.public.User
        .where({ email })
        .first();

    if (existingUser) {
        throw new Error("Email already exists");
    }

    const passwordHash = await bcrypt.hash(password, 12);

    await db.orm.public.User.create({
        name,
        email,
        passwordHash,
        role: "STUDENT",
    });

    redirect("/dashboard/students");
}