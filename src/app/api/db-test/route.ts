import { NextResponse } from "next/server";
import { db } from "@/lib/prisma";

export async function GET() {
    try {
        const users = await db.orm.public.User.all();
        const attempts = await db.orm.public.QuizAttempt.all();

        return NextResponse.json({
            connected: true,
            usersCount: users.length,
            quizAttemptsCount: attempts.length,
        });
    } catch (error) {
        console.error("Database connection error:", error);

        return NextResponse.json(
            {
                connected: false,
                message: "Database connection failed",
            },
            { status: 500 }
        );
    }
}