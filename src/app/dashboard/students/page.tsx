import Link from "next/link";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import ConfirmDeleteButton from "@/app/dashboard/components/ConfirmDeleteButton";
import { CreateUserForm } from "@/app/dashboard/components/UserAccountForms";
import { createStudent, deleteStudent } from "./actions";

export const instant = false;

export default async function StudentsPage() {
    await requireAdmin();

    const users = await db.orm.public.User.all();

    const students = users
        .filter((user) => user.role === "STUDENT")
        .sort((a, b) => a.name.localeCompare(b.name));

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

                    <CreateUserForm
                        action={createStudent}
                        roleLabel="Student"
                    />
                </section>

                <section>
                    <h2 className="text-xl font-bold mb-4">
                        All Students
                    </h2>

                    {students.length === 0 ? (
                        <p className="bg-white p-6 rounded-lg text-gray-600">
                            No students found.
                        </p>
                    ) : (
                        <div className="grid gap-4">
                            {students.map((student) => (
                                <div
                                    key={student.id}
                                    className="bg-white p-5 rounded-lg shadow flex flex-wrap items-center justify-between gap-4"
                                >
                                    <div>
                                        <Link
                                            href={`/dashboard/students/${student.id}`}
                                            className="text-xl font-bold text-blue-600 hover:underline"
                                        >
                                            {student.name}
                                        </Link>

                                        <p className="text-gray-600">
                                            {student.email}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <Link
                                            href={`/dashboard/students/${student.id}`}
                                            className="border px-4 py-2 rounded-lg text-sm hover:bg-gray-50"
                                        >
                                            Edit / Manage
                                        </Link>

                                        <form
                                            action={deleteStudent.bind(
                                                null,
                                                student.id
                                            )}
                                        >
                                            <ConfirmDeleteButton
                                                confirmMessage={`Delete student "${student.name}" and all their attempts/enrollments?`}
                                            />
                                        </form>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
