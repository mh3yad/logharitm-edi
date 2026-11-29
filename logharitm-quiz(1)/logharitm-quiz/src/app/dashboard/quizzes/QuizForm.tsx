"use client";

import { useActionState } from "react";
import { createQuiz } from "./actions";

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

export default function QuizForm({
  lessons,
  defaultLessonId,
}: {
  lessons: { id: string; label: string }[];
  defaultLessonId?: string;
}) {
  const [state, action, pending] = useActionState(createQuiz, {} as { error?: string });

  return (
    <form action={action} className="space-y-4">
      <label className="block">
        <span className="text-sm font-medium">Lesson</span>
        <select name="lessonId" required defaultValue={defaultLessonId ?? ""} className="mt-1 w-full rounded border p-2">
          <option value="">Choose a lesson…</option>
          {lessons.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-sm font-medium">Title (optional, defaults to JSON title / lesson title)</span>
        <input name="title" className="mt-1 w-full rounded border p-2" />
      </label>

      <label className="block">
        <span className="text-sm font-medium">Questions JSON</span>
        <textarea
          name="json"
          required
          rows={16}
          dir="ltr"
          spellCheck={false}
          className="mt-1 w-full rounded border p-2 font-mono text-sm"
          placeholder="Paste quiz JSON here"
        />
      </label>

      {state.error && (
        <p className="rounded bg-red-50 p-3 text-sm text-red-700" dir="ltr">
          {state.error}
        </p>
      )}

      <button disabled={pending} className="rounded bg-black px-4 py-2 text-white disabled:opacity-50">
        {pending ? "Saving…" : "Create exam"}
      </button>

      <details className="rounded border p-3 text-sm">
        <summary className="cursor-pointer font-medium">JSON format & example</summary>
        <ul className="my-2 list-disc space-y-1 pl-5 text-gray-600">
          <li><code>type</code>: <code>mcq</code> | <code>tf</code> | <code>code</code></li>
          <li><code>mcq</code> / <code>code</code>: 2–4 <code>options</code>, <code>answer</code> = 0-based index of the correct one (shuffled for students)</li>
          <li><code>tf</code>: <code>answer</code> is <code>true</code> or <code>false</code></li>
          <li><code>code</code>: also needs <code>code</code> (use ____ for the blank)</li>
          <li><code>timers</code> are seconds per question type (optional)</li>
        </ul>
        <pre className="overflow-x-auto rounded bg-gray-100 p-3 text-xs" dir="ltr">{SAMPLE}</pre>
      </details>
    </form>
  );
}
