import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import ConfirmDeleteButton from "@/app/dashboard/components/ConfirmDeleteButton";
import { EditUserForm } from "@/app/dashboard/components/UserAccountForms";
import {
    deleteParent,
    linkStudent,
    unlinkStudent,
    updateParent,
} from "../actions";

export const instant = false;

export default async function ParentDetailsPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    await requireAdmin();

    const { id } = await params;

    const parent = await db.orm.public.User.where({ id }).first();

    if (!parent || parent.role !== "PARENT") {
        notFound();
    }

    const [allUsers, links] = await Promise.all([
        db.orm.public.User.all(),
        db.orm.public.ParentStudent.where({ parentId: id }).all(),
    ]);

    const linkedIds = new Set(links.map((l) => l.studentId));
    const students = allUsers
        .filter((u) => u.role === "STUDENT")
        .sort((a, b) => a.name.localeCompare(b.name));

    const linkedStudents = students.filter((s) => linkedIds.has(s.id));
    const availableStudents = students.filter((s) => !linkedIds.has(s.id));

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                <section className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <Link
                            href="/dashboard/parents"
                            className="text-blue-600 hover:underline text-sm"
                        >
                            ← All parents
                        </Link>

                        <h1 className="text-3xl font-bold mt-2 mb-1">
                            {parent.name}
                        </h1>

                        <p className="text-gray-600">{parent.email}</p>
                    </div>

                    <form action={deleteParent.bind(null, id)}>
                        <ConfirmDeleteButton
                            label="Delete Parent"
                            confirmMessage={`Delete parent "${parent.name}"?`}
                        />
                    </form>
                </section>

                <section className="bg-white p-6 rounded-xl shadow">
                    <h2 className="text-xl font-bold mb-4">
                        Edit Parent
                    </h2>

                    <EditUserForm
                        action={updateParent.bind(null, id)}
                        initialName={parent.name}
                        initialEmail={parent.email}
                        submitLabel="Save Parent"
                    />
                </section>

                <section className="bg-white p-6 rounded-xl shadow space-y-4">
                    <h2 className="text-xl font-bold">
                        Linked Students ({linkedStudents.length})
                    </h2>

                    {availableStudents.length > 0 && (
                        <form
                            action={linkStudent.bind(null, id)}
                            className="flex gap-3"
                        >
                            <select
                                name="studentId"
                                required
                                className="flex-1 border rounded-lg p-3"
                            >
                                <option value="">
                                    Select a student to link
                                </option>
                                {availableStudents.map((student) => (
                                    <option key={student.id} value={student.id}>
                                        {student.name} ({student.email})
                                    </option>
                                ))}
                            </select>

                            <button
                                type="submit"
                                className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
                            >
                                Link Student
                            </button>
                        </form>
                    )}

                    {linkedStudents.length === 0 ? (
                        <p className="text-gray-600">
                            No students linked to this parent yet.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {linkedStudents.map((student) => (
                                <div
                                    key={student.id}
                                    className="border rounded-lg p-4 flex items-center justify-between gap-4"
                                >
                                    <div>
                                        <Link
                                            href={`/dashboard/students/${student.id}`}
                                            className="font-bold text-blue-600 hover:underline"
                                        >
                                            {student.name}
                                        </Link>
                                        <p className="text-sm text-gray-600">
                                            {student.email}
                                        </p>
                                    </div>

                                    <form
                                        action={unlinkStudent.bind(
                                            null,
                                            id,
                                            student.id
                                        )}
                                    >
                                        <button
                                            type="submit"
                                            className="text-red-600 text-sm hover:underline"
                                        >
                                            Unlink
                                        </button>
                                    </form>
                                </div>
                            ))}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
