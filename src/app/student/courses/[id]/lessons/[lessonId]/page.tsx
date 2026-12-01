import { auth } from "@/../auth";
import { redirect, notFound } from "next/navigation";
import { db } from "@/lib/prisma";
import QuizBlock from "@/app/student/components/QuizBlock";
import LessonExamsList from "@/app/student/components/LessonExamsList";

export const instant = false;

export default async function StudentLessonPage({
    params,
}: {
    params: Promise<{ id: string; lessonId: string }>;
}) {
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

    if (session.user.role !== "STUDENT") {
        redirect("/dashboard");
    }

    const { id, lessonId } = await params;

    // Check that the student is assigned to this course
    const assignment = await db.orm.public.StudentCourse
        .where({
            studentId: session.user.id,
            courseId: id,
        })
        .first();

    if (!assignment) {
        redirect("/student");
    }

    const lesson = await db.orm.public.Lesson
        .where({
            id: lessonId,
            courseId: id,
            isPublished: true,
        })
        .first();

    if (!lesson) {
        notFound();
    }

    const existingAttempt = await db.orm.public.QuizAttempt
        .where({
            studentId: session.user.id,
            lessonId,
        })
        .first();

    const content = lesson.content as {
        title: string;
        description?: string;
        estimatedMinutes?: number;
        topics?: string[];
        sections: {
            title: string;
            emoji?: string;
            blocks: {
                type: string;
                [key: string]: unknown;
            }[];
        }[];
    };

    return (
        <main className="min-h-screen bg-gray-50 p-6">
            <div className="max-w-4xl mx-auto space-y-8">

                <a
                    href={`/student/courses/${id}`}
                    className="text-blue-600 hover:underline"
                >
                    ← Back to Course
                </a>

                <header className="bg-white rounded-xl p-6 shadow">
                    <h1 className="text-3xl font-bold">
                        {content.title}
                    </h1>

                    {content.description && (
                        <p className="text-gray-600 mt-3">
                            {content.description}
                        </p>
                    )}

                    {content.estimatedMinutes && (
                        <p className="text-sm text-gray-500 mt-3">
                            Estimated time: {content.estimatedMinutes} minutes
                        </p>
                    )}
                </header>

                {content.topics && (
                    <section className="bg-white rounded-xl p-6 shadow">
                        <h2 className="font-bold text-lg mb-3">
                            What You Will Learn
                        </h2>

                        <ul className="list-disc pl-6 space-y-2">
                            {content.topics.map((topic, index) => (
                                <li key={index}>{topic}</li>
                            ))}
                        </ul>
                    </section>
                )}

                {content.sections.map((section, sectionIndex) => (
                    <section
                        key={sectionIndex}
                        className="bg-white rounded-xl p-6 shadow space-y-6"
                    >
                        <h2 className="text-2xl font-bold">
                            {section.emoji} {section.title}
                        </h2>

                        {section.blocks.map((block, blockIndex) => (
                            <div key={blockIndex}>
                                {block.type === "explanation" && (
                                    <div className="space-y-2">
                                        {typeof block.title === "string" && (
                                            <h3 className="text-xl font-semibold">
                                                {block.title}
                                            </h3>
                                        )}

                                        <p className="text-gray-700 leading-8 whitespace-pre-wrap">
                                            {String(block.content ?? "")}
                                        </p>
                                    </div>
                                )}

                                {block.type === "code" && (
                                    <div className="space-y-2">
                                        {typeof block.title === "string" && (
                                            <h3 className="text-xl font-semibold">
                                                {block.title}
                                            </h3>
                                        )}

                                        <pre className="bg-gray-900 text-green-300 p-5 rounded-lg overflow-x-auto">
                                            <code>
                                                {String(block.code ?? "")}
                                            </code>
                                        </pre>

                                        {typeof block.output === "string" && (
                                            <p className="bg-gray-100 p-4 rounded-lg whitespace-pre-wrap">
                                                {block.output}
                                            </p>
                                        )}
                                    </div>
                                )}

                                {block.type === "note" && (
                                    <div className="bg-blue-50 border-l-4 border-blue-500 p-4 rounded">
                                        {String(block.content ?? "")}
                                    </div>
                                )}

                                {block.type === "interactive" && (
                                    <div className="bg-gray-100 p-4 rounded-lg">
                                        Interactive component: {String(block.component ?? "")}
                                    </div>
                                )}

                                {block.type === "quiz" && (
                                    <QuizBlock
                                        lessonId={lessonId}
                                        sectionIndex={sectionIndex}
                                        blockIndex={blockIndex}
                                        questions={block.questions as {
                                            question: string;
                                            options: string[];
                                            explanation?: string;
                                        }[]}
                                        initialResult={
                                            existingAttempt
                                                ? {
                                                    score: existingAttempt.score,
                                                    totalQuestions: existingAttempt.totalQuestions,
                                                    correctAnswers: (block.questions as {
                                                        correctAnswer: number;
                                                    }[]).map((question) => question.correctAnswer),
                                                }
                                                : null
                                        }
                                        initialAnswers={
                                            existingAttempt
                                                ? existingAttempt.answers as Record<string, number>
                                                : {}
                                        }
                                    />
                                )}
                            </div>
                        ))}
                    </section>
                ))}

                <LessonExamsList
                    studentId={session.user.id as string}
                    lessonId={lessonId}
                />

            </div>
        </main>
    );
}