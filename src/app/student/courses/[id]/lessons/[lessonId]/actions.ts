"use server";

import { auth } from "@/../auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";

export async function submitQuiz(
    lessonId: string,
    sectionIndex: number,
    blockIndex: number,
    answers: Record<string, number>
) {
    const session = await auth();

    if (!session?.user || session.user.role !== "STUDENT") {
        redirect("/login");
    }

    // Get published lesson
    const lesson = await db.orm.public.Lesson
        .where({
            id: lessonId,
            isPublished: true,
        })
        .first();

    if (!lesson) {
        throw new Error("Lesson not found");
    }

    

    // Check student enrollment
    const assignment = await db.orm.public.StudentCourse
        .where({
            studentId: session.user.id,
            courseId: lesson.courseId,
        })
        .first();

    if (!assignment) {
        throw new Error("You are not enrolled in this course");
    }

    const existingAttempt = await db.orm.public.QuizAttempt
        .where({
            studentId: session.user.id,
            lessonId,
        })
        .first();

    if (existingAttempt) {
        throw new Error("You have already submitted this quiz");
    }

    const content = lesson.content as {
        sections: {
            blocks: {
                type: string;
                questions?: {
                    question: string;
                    options: string[];
                    correctAnswer: number;
                }[];
            }[];
        }[];
    };

    const quizBlock = content.sections?.[sectionIndex]?.blocks?.[blockIndex];

    if (!quizBlock || quizBlock.type !== "quiz" || !quizBlock.questions) {
        throw new Error("Quiz not found");
    }

    const questions = quizBlock.questions;

    if (Object.keys(answers).length !== questions.length) {
        throw new Error("Please answer all questions");
    }

    let score = 0;

    questions.forEach((question, index) => {
        const answer = answers[index];

        if (
            !Number.isInteger(answer) ||
            answer < 0 ||
            answer >= question.options.length
        ) {
            throw new Error("Invalid answer");
        }

        if (answer === question.correctAnswer) {
            score++;
        }
    });

    await db.orm.public.QuizAttempt.create({
        studentId: session.user.id,
        lessonId,
        score,
        totalQuestions: questions.length,
        answers,
    });

    return {
        success: true,
        score,
        totalQuestions: questions.length,
        correctAnswers: questions.map((question) => question.correctAnswer),
    };
}