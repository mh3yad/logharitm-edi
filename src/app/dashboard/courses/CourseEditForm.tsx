"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/admin-users";

type CourseEditFormProps = {
    action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
    initialTitle: string;
    initialDescription: string;
};

/** Inline collapsible edit form for a course. */
export default function CourseEditForm({
    action,
    initialTitle,
    initialDescription,
}: CourseEditFormProps) {
    const [state, formAction, pending] = useActionState(action, {});

    return (
        <details className="mt-4 border-t border-[var(--mm-line)] pt-3">
            <summary className="cursor-pointer text-sm font-bold text-[var(--mm-teal-deep)] hover:text-[var(--mm-orange)] select-none">
                Edit Course
            </summary>

            <form action={formAction} className="mt-3 space-y-3">
                <div>
                    <label className="block text-sm font-bold text-[var(--mm-body-text)] mb-1">
                        Title
                    </label>
                    <input
                        type="text"
                        name="title"
                        required
                        defaultValue={initialTitle}
                        className="mm-input text-sm"
                    />
                </div>

                <div>
                    <label className="block text-sm font-bold text-[var(--mm-body-text)] mb-1">
                        Description
                    </label>
                    <textarea
                        name="description"
                        rows={2}
                        defaultValue={initialDescription}
                        className="mm-input text-sm"
                    />
                </div>

                {state.error && (
                    <p className="bg-[#fce8e6] text-[#c93b32] text-sm font-bold rounded-xl p-2.5">
                        {state.error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={pending}
                    className="mm-btn-primary text-sm py-2 px-4"
                >
                    {pending ? "Saving..." : "Save Course"}
                </button>
            </form>
        </details>
    );
}
