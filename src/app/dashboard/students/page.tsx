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
        <main className="min-h-screen p-6 sm:p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                <h1 className="text-3xl font-extrabold text-[var(--mm-ink)]">
                    Students ({students.length})
                </h1>

                <section className="mm-card p-6">
                    <h2 className="text-xl font-extrabold mb-5">
                        Add New Student
                    </h2>

                    <CreateUserForm
                        action={createStudent}
                        roleLabel="Student"
                    />
                </section>

                <section>
                    <h2 className="text-xl font-extrabold mb-4">
                        All Students
                    </h2>

                    {students.length === 0 ? (
                        <p className="mm-card p-6 text-[var(--mm-muted)]">
                            No students found.
                        </p>
                    ) : (
                        <div className="grid gap-4">
                            {students.map((student) => (
                                <div
                                    key={student.id}
                                    className="mm-card p-5 flex flex-wrap items-center justify-between gap-4"
                                >
                                    <div>
                                        <Link
                                            href={`/dashboard/students/${student.id}`}
                                            className="text-xl font-extrabold text-[var(--mm-teal-deep)] hover:underline"
                                        >
                                            {student.name}
                                        </Link>

                                        <p className="text-[var(--mm-body-text)]">
                                            {student.email}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-3">
                                        <Link
                                            href={`/dashboard/students/${student.id}`}
                                            className="mm-btn-ghost text-sm py-2 px-4"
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
