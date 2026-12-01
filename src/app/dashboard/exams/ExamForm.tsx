"use client";

import { useActionState } from "react";
import { createExam } from "./actions";
import CourseLessonSelect from "./CourseLessonSelect";

const SAMPLE = `{
  "title": "كويز while loop",
  "timers": { "mcq": 20, "tf": 15, "code": 30 },
  "questions": [
    {
      "type": "mcq",
      "q": "الـ while loop بتكرر الكود لحد إمتى؟",
      "options": ["لحد ما الشرط يبقى false", "لحد ما الشرط يبقى true", "مرة واحدة بس", "10 مرات دايمًا"],
      "answer": 0,
      "explanation": "بتخرج أول ما الشرط يبقى false."
    },
    {
      "type": "tf",
      "q": "أول index في الأراي هو 1.",
      "answer": false,
      "explanation": "أول index هو 0."
    },
    {
      "type": "code",
      "q": "كمّل الشرط:",
      "code": "int i = 1;\\nwhile (____) {\\n    cout << i;\\n    i++;\\n}",
      "options": ["i <= 5", "i < 1", "i > 5", "i == 5"],
      "answer": 0,
      "explanation": "i <= 5 بتخلي اللوب يشتغل من 1 لحد 5."
    }
  ]
}`;

type Course = {
    id: string;
    title: string;
    lessons: { id: string; title: string }[];
};

export default function ExamForm({
    courses,
    defaultLessonId,
}: {
    courses: Course[];
    defaultLessonId?: string;
}) {
    const [state, action, pending] = useActionState(
        createExam,
        {} as { error?: string }
    );

    return (
        <form action={action} className="space-y-4">
            <CourseLessonSelect
                courses={courses}
                defaultLessonId={defaultLessonId}
            />

            <div>
                <label className="block mb-2 font-medium">
                    Title (optional — defaults to the JSON title, then the lesson title)
                </label>

                <input
                    name="title"
                    className="w-full border rounded-lg p-3"
                />
            </div>

            <div>
                <label className="block mb-2 font-medium">
                    Questions JSON
                </label>

                <textarea
                    name="json"
                    required
                    rows={16}
                    dir="ltr"
                    spellCheck={false}
                    placeholder="Paste exam JSON here..."
                    className="w-full border rounded-lg p-4 font-mono text-sm"
                />
            </div>

            {state.error && (
                <p
                    dir="ltr"
                    className="bg-red-50 text-red-700 text-sm rounded-lg p-3"
                >
                    {state.error}
                </p>
            )}

            <button
                type="submit"
                disabled={pending}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
                {pending ? "Saving..." : "Create Exam"}
            </button>

            <details className="border rounded-lg p-4 text-sm">
                <summary className="cursor-pointer font-medium">
                    JSON format &amp; example
                </summary>

                <ul className="my-3 list-disc pl-5 space-y-1 text-gray-600">
                    <li>
                        <code>type</code>: <code>mcq</code> | <code>tf</code> | <code>code</code>
                    </li>
                    <li>
                        <code>mcq</code> / <code>code</code>: 2–4 <code>options</code>,{" "}
                        <code>answer</code> = 0-based index of the correct option
                        (options are shuffled for students)
                    </li>
                    <li>
                        <code>tf</code>: <code>answer</code> is <code>true</code> or <code>false</code>
                    </li>
                    <li>
                        <code>code</code>: also needs <code>code</code> (use ____ for the blank)
                    </li>
                    <li>
                        <code>timers</code> are seconds per question type (optional)
                    </li>
                </ul>

                <pre
                    dir="ltr"
                    className="bg-gray-100 rounded-lg p-4 text-xs overflow-x-auto"
                >
                    {SAMPLE}
                </pre>
            </details>
        </form>
    );
}