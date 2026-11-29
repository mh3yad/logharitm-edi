import { auth } from "@/../auth";
import { redirect } from "next/navigation";
import { db } from "@/lib/prisma";
import { createStudent } from "./actions";

export const instant = false;

export default async function StudentsPage() {
    const session = await auth();

    if (!session?.user || session.user.role !== "ADMIN") {
        redirect("/login");
    }

    const users = await db.orm.public.User.all();

    const students = users.filter(
        (user) => user.role === "STUDENT"
    );

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-5xl mx-auto space-y-8">

                <h1 className="text-3xl font-bold">
                    Students ({students.length})
                </h1>

                <section className="bg-white p-6 rounded-xl shadow">
                    <h2 className="text-xl font-bold mb-5">
                        Add New Student
                    </h2>

                    <form action={createStudent} className="space-y-4">
                        <input
                            name="name"
                            required
                            placeholder="Student Name"
                            className="w-full border rounded-lg p-3"
                        />

                        <input
                            name="email"
                            type="email"
                            required
                            placeholder="Email"
                            className="w-full border rounded-lg p-3"
                        />

                        <input
                            name="password"
                            type="password"
                            required
                            minLength={6}
                            placeholder="Password"
                            className="w-full border rounded-lg p-3"
                        />

                        <button
                            type="submit"
                            className="bg-blue-600 text-white px-6 py-3 rounded-lg"
                        >
                            Create Student
                        </button>
                    </form>
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">
                        All Students
                    </h2>

                    <div className="grid gap-4">
                        {students.map((student) => (
                            <div
                                key={student.id}
                                className="bg-white p-5 rounded-lg shadow"
                            >
                                <a
                                    href={`/dashboard/students/${student.id}`}
                                    className="text-xl font-bold text-blue-600"
                                >
                                    {student.name}
                                </a>

                                <p className="text-gray-600">
                                    {student.email}
                                </p>
                            </div>
                        ))}
                    </div>
                </section>

            </div>
        </main>
    );
}