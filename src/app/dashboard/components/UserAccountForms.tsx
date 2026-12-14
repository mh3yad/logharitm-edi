"use client";

import { useActionState } from "react";
import type { ActionState } from "@/lib/admin-users";

type CreateUserFormProps = {
    action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
    roleLabel: string;
};

/** Create form for Student and Parent accounts with inline validation errors. */
export function CreateUserForm({ action, roleLabel }: CreateUserFormProps) {
    const [state, formAction, pending] = useActionState(action, {});

    return (
        <form action={formAction} className="space-y-4">
            <input
                name="name"
                required
                placeholder={`${roleLabel} Name`}
                className="mm-input"
            />

            <input
                name="email"
                type="email"
                required
                placeholder="Email"
                className="mm-input"
            />

            <input
                name="password"
                type="password"
                required
                minLength={6}
                placeholder="Password (min 6 characters)"
                className="mm-input"
            />

            {state.error && (
                <p className="bg-[#fce8e6] text-[#c93b32] text-sm font-bold rounded-xl p-3">
                    {state.error}
                </p>
            )}

            <button
                type="submit"
                disabled={pending}
                className="mm-btn-primary text-sm"
            >
                {pending ? "Creating..." : `Create ${roleLabel}`}
            </button>
        </form>
    );
}

type EditUserFormProps = {
    action: (prev: ActionState, formData: FormData) => Promise<ActionState>;
    initialName: string;
    initialEmail: string;
    submitLabel: string;
};

/** Edit form for Student and Parent accounts (password optional). */
export function EditUserForm({
    action,
    initialName,
    initialEmail,
    submitLabel,
}: EditUserFormProps) {
    const [state, formAction, pending] = useActionState(action, {});

    return (
        <form action={formAction} className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
                <div>
                    <label className="block text-sm font-bold text-[var(--mm-body-text)] mb-1">
                        Name
                    </label>
                    <input
                        name="name"
                        required
                        defaultValue={initialName}
                        className="mm-input"
                    />
                </div>

                <div>
                    <label className="block text-sm font-bold text-[var(--mm-body-text)] mb-1">
                        Email
                    </label>
                    <input
                        name="email"
                        type="email"
                        required
                        defaultValue={initialEmail}
                        className="mm-input"
                    />
                </div>
            </div>

            <div>
                <label className="block text-sm font-bold text-[var(--mm-body-text)] mb-1">
                    New Password (optional — leave blank to keep current)
                </label>
                <input
                    name="password"
                    type="password"
                    minLength={6}
                    placeholder="••••••"
                    className="mm-input"
                />
            </div>

            {state.error && (
                <p className="bg-[#fce8e6] text-[#c93b32] text-sm font-bold rounded-xl p-3">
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
    );
}
