"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

const ROLE_ROUTES: Record<string, string> = {
    ADMIN: "/dashboard",
    STUDENT: "/student",
    PARENT: "/parent",
};

/** Shared Megaminds-styled login card used on `/` and `/login`. */
export default function LoginForm() {
    const router = useRouter();

    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();

        setError("");
        setLoading(true);

        const result = await signIn("credentials", {
            email: email.trim().toLowerCase(),
            password,
            redirect: false,
        });

        if (result?.error) {
            setLoading(false);
            setError("Email or password is incorrect");
            return;
        }

        const response = await fetch("/api/auth/session");
        const session = await response.json();
        setLoading(false);

        const target = ROLE_ROUTES[session?.user?.role];

        if (!target) {
            setError("Invalid user role");
            return;
        }

        router.refresh();
        router.replace(target);
    }

    return (
        <main className="min-h-screen flex items-center justify-center p-4">
            <form
                onSubmit={handleSubmit}
                className="mm-card w-full max-w-md p-8 space-y-5 mm-rise"
            >
                <div className="text-center space-y-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/logo.jpg"
                        alt="Logharitm"
                        className="w-20 h-20 rounded-2xl mx-auto shadow-md mm-float"
                    />
                    <span className="mm-eyebrow">Logharitm Academy 🚀</span>
                    <h1 className="text-2xl font-extrabold text-[var(--mm-ink)]">
                        Welcome Back!
                    </h1>
                </div>

                <div>
                    <label className="block mb-1.5 text-sm font-bold text-[var(--mm-body-text)]">
                        Email
                    </label>
                    <input
                        type="email"
                        required
                        dir="ltr"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@logharitm.edu"
                        className="mm-input"
                    />
                </div>

                <div>
                    <label className="block mb-1.5 text-sm font-bold text-[var(--mm-body-text)]">
                        Password
                    </label>
                    <input
                        type="password"
                        required
                        dir="ltr"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="mm-input"
                    />
                </div>

                {error && (
                    <p className="bg-[#fce8e6] text-[#c93b32] text-sm font-bold rounded-xl p-3">
                        {error}
                    </p>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="mm-btn-primary w-full py-3 text-base"
                >
                    {loading ? "Logging in..." : "Login 🚀"}
                </button>
            </form>
        </main>
    );
}
