"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";

export default function LoginPage() {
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
        console.log(session)
        setLoading(false);
        
        if (session?.user?.role === "ADMIN") {
            router.push("/dashboard");
        } else if (session?.user?.role === "STUDENT") {
            router.push("/students");
        } else {
            setError("Invalid user role");
            return;
        }

        router.refresh();
    }

    return (
        <main className="min-h-screen flex items-center justify-center bg-gray-100 p-4">
            <form
                onSubmit={handleSubmit}
                className="w-full max-w-md bg-white p-8 rounded-xl shadow space-y-5"
            >
                <h1 className="text-2xl font-bold text-center">
                    Logharitm Admin Login
                </h1>

                <div>
                    <label className="block mb-2">Email</label>
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full border rounded-lg p-3"
                    />
                </div>

                <div>
                    <label className="block mb-2">Password</label>
                    <input
                        type="password"
                        required
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full border rounded-lg p-3"
                    />
                </div>

                {error && (
                    <p className="text-red-600 text-sm">{error}</p>
                )}
                {error}
                <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-blue-600 text-white p-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                    {loading ? "Logging in..." : "Login"}
                </button>
            </form>
        </main>
    );
}