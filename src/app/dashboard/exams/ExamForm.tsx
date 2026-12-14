"use client";

import { useActionState } from "react";
import { createExam } from "./actions";
import CourseLessonSelect from "./CourseLessonSelect";
import JsonBlueprint from "@/app/dashboard/components/JsonBlueprint";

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

type ExamFormAction = (
    prev: { error?: string },
    formData: FormData
) => Promise<{ error?: string }>;

export default function ExamForm({
    courses,
    defaultLessonId,
    action = createExam,
    submitLabel = "Create Exam",
    redirectTo,
    initialValues,
}: {
    courses: Course[];
    defaultLessonId?: string;
    action?: ExamFormAction;
    submitLabel?: string;
    redirectTo?: string;
    initialValues?: {
        lessonId: string;
        title: string;
        dueAt: string;
        json: string;
    };
}) {
    const [state, formAction, pending] = useActionState(
        action,
        {} as { error?: string }
    );

    return (
        <form action={formAction} className="space-y-4">
            {redirectTo && (
                <input type="hidden" name="redirectTo" value={redirectTo} />
            )}

            <CourseLessonSelect
                courses={courses}
                defaultLessonId={initialValues?.lessonId ?? defaultLessonId}
            />

            <div className="grid gap-4 md:grid-cols-2">
                <div>
                    <label className="block mb-2 font-medium">
                        Title (optional — defaults to the JSON title, then the lesson title)
                    </label>

                    <input
                        name="title"
                        defaultValue={initialValues?.title ?? ""}
                        className="mm-input"
                    />
                </div>

                <div>
                    <label className="block mb-2 font-medium">
                        Due Date (optional)
                    </label>

                    <input
                        name="dueAt"
                        type="datetime-local"
                        defaultValue={initialValues?.dueAt ?? ""}
                        className="mm-input"
                    />
                </div>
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
                    defaultValue={initialValues?.json ?? ""}
                    placeholder="Paste exam JSON here..."
                    className="mm-input font-mono text-sm"
                />
            </div>

            {state.error && (
                <p
                    dir="ltr"
                    className="bg-[#fce8e6] text-[#c93b32] text-sm font-bold rounded-xl p-3"
                >
                    {state.error}
                </p>
            )}

            <button
                type="submit"
                disabled={pending}
                className="mm-btn-primary text-sm"
            >
                {pending ? "Saving..." : submitLabel}
            </button>

            <JsonBlueprint
                title="Questions JSON Blueprint & Example"
                sample={SAMPLE}
                notes={
                    <ul className="list-disc pl-5 space-y-1">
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
                            <code>timers</code> are seconds per question type (optional, 5–300)
                        </li>
                    </ul>
                }
            />
        </form>
    );
}
