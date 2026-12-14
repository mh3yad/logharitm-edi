import Link from "next/link";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import ConfirmDeleteButton from "@/app/dashboard/components/ConfirmDeleteButton";
import { CreateUserForm } from "@/app/dashboard/components/UserAccountForms";
import { createParent, deleteParent } from "./actions";

export const instant = false;

export default async function ParentsPage() {
    await requireAdmin();

    const [users, links] = await Promise.all([
        db.orm.public.User.all(),
        db.orm.public.ParentStudent.all(),
    ]);

    const parents = users
        .filter((user) => user.role === "PARENT")
        .sort((a, b) => a.name.localeCompare(b.name));

    return (
        <main className="min-h-screen p-6 sm:p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                <h1 className="text-3xl font-extrabold text-[var(--mm-ink)]">
                    Parents ({parents.length})
                </h1>

                <section className="mm-card p-6">
                    <h2 className="text-xl font-extrabold mb-5">
                        Add New Parent
                    </h2>

                    <CreateUserForm
                        action={createParent}
                        roleLabel="Parent"
                    />
                </section>

                <section>
                    <h2 className="text-xl font-extrabold mb-4">
                        All Parents
                    </h2>

                    {parents.length === 0 ? (
                        <p className="mm-card p-6 text-[var(--mm-muted)]">
                            No parents found.
                        </p>
                    ) : (
                        <div className="grid gap-4">
                            {parents.map((parent) => {
                                const childCount = links.filter(
                                    (l) => l.parentId === parent.id
                                ).length;

                                return (
                                    <div
                                        key={parent.id}
                                        className="mm-card p-5 flex flex-wrap items-center justify-between gap-4"
                                    >
                                        <div>
                                            <Link
                                                href={`/dashboard/parents/${parent.id}`}
                                                className="text-xl font-extrabold text-[var(--mm-teal-deep)] hover:underline"
                                            >
                                                {parent.name}
                                            </Link>

                                            <p className="text-[var(--mm-body-text)]">
                                                {parent.email} · {childCount} linked{" "}
                                                {childCount === 1
                                                    ? "student"
                                                    : "students"}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <Link
                                                href={`/dashboard/parents/${parent.id}`}
                                                className="mm-btn-ghost text-sm py-2 px-4"
                                            >
                                                Edit / Manage
                                            </Link>

                                            <form
                                                action={deleteParent.bind(
                                                    null,
                                                    parent.id
                                                )}
                                            >
                                                <ConfirmDeleteButton
                                                    confirmMessage={`Delete parent "${parent.name}"?`}
                                                />
                                            </form>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>
            </div>
        </main>
    );
}
