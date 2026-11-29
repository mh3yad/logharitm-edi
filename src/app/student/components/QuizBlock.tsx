"use client";

import { useState } from "react";
import { submitQuiz } from "@/app/student/courses/[id]/lessons/[lessonId]/actions";

type QuizQuestion = {
    question: string;
    options: string[];
    explanation?: string;
};

type QuizBlockProps = {
    questions: QuizQuestion[];
    lessonId: string;
    sectionIndex: number;
    blockIndex: number;
    initialResult: {
        score: number;
        totalQuestions: number;
        correctAnswers?: number[];
    } | null;
    initialAnswers: Record<string, number>;
};

export default function QuizBlock({
    questions,
    lessonId,
    sectionIndex,
    blockIndex,
    initialResult,
    initialAnswers,
}: QuizBlockProps) {
    const [answers, setAnswers] = useState<Record<number, number>>(
        initialAnswers as Record<number, number>
    );
    const [result, setResult] = useState<{
        score: number;
        totalQuestions: number;
        correctAnswers?: number[];
    } | null>(initialResult);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit() {
        if (Object.keys(answers).length !== questions.length) {
            setError("Please answer all questions first.");
            return;
        }

        try {
            setLoading(true);
            setError("");

            const response = await submitQuiz(
                lessonId,
                sectionIndex,
                blockIndex,
                answers
            );

            setResult(response);
        } catch (error) {
            console.error("Quiz submission error:", error);
            setError(error instanceof Error ? error.message : "Failed to submit quiz. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="space-y-6 bg-yellow-50 p-5 rounded-lg">
            <h3 className="text-xl font-bold">Quiz</h3>

            {questions.map((question, index) => (
                <div key={index} className="space-y-3">
                    <p className="font-semibold">
                        {index + 1}. {question.question}
                    </p>

                    <div className="space-y-2">
                        {question.options.map((option, optionIndex) => {
                            const isCorrect =
                                optionIndex === result?.correctAnswers?.[index];

                            const isSelected =
                                answers[index] === optionIndex;

                            let style =
                                "border-gray-300 hover:bg-gray-100";

                            if (result && isCorrect) {
                                style = "border-green-500 bg-green-100";
                            } else if (result && isSelected) {
                                style = "border-red-500 bg-red-100";
                            } else if (isSelected) {
                                style = "border-blue-500 bg-blue-100";
                            }

                            return (
                                <button
                                    key={optionIndex}
                                    type="button"
                                    disabled={!!result || loading}
                                    onClick={() =>
                                        setAnswers((prev) => ({
                                            ...prev,
                                            [index]: optionIndex,
                                        }))
                                    }
                                    className={`block w-full text-left border rounded-lg p-3 transition ${style}`}
                                >
                                    {option}
                                </button>
                            );
                        })}
                    </div>

                    {result && question.explanation && (
                        <p className="text-sm text-gray-700 bg-white p-3 rounded-lg">
                            {question.explanation}
                        </p>
                    )}
                </div>
            ))}

            {error && (
                <p className="text-red-600">{error}</p>
            )}

            {!result ? (
                <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading}
                    className="bg-blue-600 text-white px-5 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? "Submitting..." : "Submit Quiz"}
                </button>
            ) : (
                <div className="bg-white p-4 rounded-lg border border-green-200">
                    <h4 className="font-bold text-lg">
                        Your Score: {result.score} / {result.totalQuestions}
                    </h4>

                    <p className="text-gray-600 mt-1">
                        {result.score === result.totalQuestions
                            ? "Perfect! Excellent work!"
                            : "Quiz submitted successfully!"}
                    </p>
                </div>
            )}
        </div>
    );
}