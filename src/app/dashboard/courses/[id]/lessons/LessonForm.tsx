"use client";

import { useActionState } from "react";
import JsonBlueprint from "@/app/dashboard/components/JsonBlueprint";
import type { ActionState } from "@/lib/admin-users";

const LESSON_SAMPLE = `{
  "version": 1,
  "title": "Variables and Memory Basics",
  "description": "Learn how variables store values in memory using simple examples.",
  "estimatedMinutes": 15,
  "topics": [
    "Declaring variables with let and const",
    "Primitive values vs. reassignment"
  ],
  "sections": [
    {
      "title": "What Is a Variable?",
      "emoji": "📦",
      "blocks": [
        {
          "type": "explanation",
          "title": "Named Boxes in Memory",
          "emoji": "💡",
          "content": "A variable is a labeled place in memory that holds a value you can read and update later."
        },
        {
          "type": "code",
          "title": "Declaring and Updating Variables",
          "language": "javascript",
          "code": "let score = 10;\\nscore = score + 5;\\nconsole.log(score);",
          "output": "15"
        },
        {
          "type": "note",
          "variant": "info",
          "content": "Use const when a value should not be reassigned, and let when it needs to change."
        },
        {
          "type": "interactive",
          "component": "variables",
          "config": {
            "initialValue": 10,
            "allowReassign": true
          }
        }
      ]
    }
  ]
}`;

type LessonFormProps = {
    action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
    submitLabel: string;
    initialValues?: {
        title: string;
        order: number;
        youtubeUrl: string;
        isPublished: boolean;
        content: string;
    };
};

/** Shared Create / Edit lesson form with JSON validation and blueprint reference. */
export default function LessonForm({
    action,
    submitLabel,
    initialValues,
}: LessonFormProps) {
    const [state, formAction, pending] = useActionState(action, {});

    return (
        <div>
            <form action={formAction} className="space-y-4">
                {initialValues && (
                    <div className="grid gap-4 md:grid-cols-2">
                        <div>
                            <label className="block mb-2 font-medium">
                                Lesson Title
                            </label>
                            <input
                                name="title"
                                required
                                defaultValue={initialValues.title}
                                className="mm-input"
                            />
                        </div>

                        <div>
                            <label className="block mb-2 font-medium">
                                Order
                            </label>
                            <input
                                name="order"
                                type="number"
                                min={1}
                                required
                                defaultValue={initialValues.order}
                                className="mm-input"
                            />
                        </div>
                    </div>
                )}

                <div>
                    <label className="block mb-2 font-medium">
                        YouTube URL (optional)
                    </label>
                    <input
                        name="youtubeUrl"
                        type="url"
                        defaultValue={initialValues?.youtubeUrl ?? ""}
                        placeholder="https://www.youtube.com/watch?v=..."
                        className="mm-input"
                    />
                </div>

                {initialValues && (
                    <label className="flex items-center gap-2 font-medium">
                        <input
                            type="checkbox"
                            name="isPublished"
                            defaultChecked={initialValues.isPublished}
                        />
                        Published
                    </label>
                )}

                <div>
                    <label className="block mb-2 font-medium">
                        Lesson JSON
                    </label>

                    <textarea
                        name="content"
                        required
                        rows={18}
                        dir="ltr"
                        spellCheck={false}
                        defaultValue={initialValues?.content ?? ""}
                        placeholder="Paste your lesson JSON here..."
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
            </form>

            <JsonBlueprint
                title="Lesson JSON Blueprint & Example"
                sample={LESSON_SAMPLE}
                notes={
                    <ul className="list-disc pl-5 space-y-1">
                        <li>
                            <code>version</code>: must be <code>1</code>; all
                            objects are strict (no unknown keys)
                        </li>
                        <li>
                            <code>sections</code>: non-empty array of sections,
                            each with <code>title</code>, optional{" "}
                            <code>emoji</code>, and <code>blocks</code>
                        </li>
                        <li>
                            <code>blocks[].type</code>:{" "}
                            <code>explanation</code> | <code>code</code> |{" "}
                            <code>note</code> (<code>variant</code>:{" "}
                            <code>info</code> | <code>warning</code> |{" "}
                            <code>success</code>) | <code>interactive</code> (
                            <code>variables</code> | <code>arithmetic</code> |{" "}
                            <code>userInput</code> | <code>typeConversion</code>{" "}
                            | <code>constants</code>)
                        </li>
                    </ul>
                }
            />
        </div>
    );
}
