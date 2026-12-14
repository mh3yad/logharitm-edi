import { signOut } from "@/../auth";
import { requireAdmin } from "@/lib/guards";
import Link from "next/link";

export const instant = false;

const dashboardItems = [
    {
        title: "Courses",
        description: "Create and manage courses and lessons.",
        href: "/dashboard/courses",
        icon: "📚",
        tint: "mm-tint-sky",
    },
    {
        title: "Students",
        description: "Add students, link parents, and manage courses.",
        href: "/dashboard/students",
        icon: "👨‍🎓",
        tint: "mm-tint-violet",
    },
    {
        title: "Parents",
        description: "Create parent accounts and link them to students.",
        href: "/dashboard/parents",
        icon: "👪",
        tint: "mm-tint-green",
    },
    {
        title: "Exams",
        description: "Create exams for lessons and assign them to students.",
        href: "/dashboard/exams",
        icon: "🎮",
        tint: "mm-tint-orange",
    },
];

export default async function DashboardPage() {
    const admin = await requireAdmin();

    return (
        <main className="min-h-screen p-6 sm:p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                <div className="mm-card p-6 sm:p-8">
                    <div className="flex flex-wrap justify-between items-center gap-4">
                        <div className="space-y-1.5">
                            <span className="mm-eyebrow">Admin Control Center ⚡</span>
                            <h1 className="text-3xl font-extrabold text-[var(--mm-ink)]">
                                Logharitm Dashboard
                            </h1>
                            <p className="text-[var(--mm-body-text)]">
                                Welcome, {admin.name}
                            </p>
                        </div>

                        <form
                            action={async () => {
                                "use server";
                                await signOut({ redirectTo: "/login" });
                            }}
                        >
                            <button
                                type="submit"
                                className="mm-btn-danger text-sm"
                            >
                                Logout
                            </button>
                        </form>
                    </div>
                </div>

                <section className="space-y-5">
                    <h2 className="text-2xl font-extrabold text-[var(--mm-ink)]">
                        <span className="text-[var(--mm-orange)]">{"{ "}</span>
                        Management
                        <span className="text-[var(--mm-orange)]">{" }"}</span>
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {dashboardItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="mm-card p-6 hover:-translate-y-1 transition flex flex-col justify-between gap-4"
                            >
                                <div className="flex items-start gap-4">
                                    <div
                                        className={`${item.tint} w-12 h-12 rounded-2xl flex items-center justify-center text-2xl shrink-0`}
                                    >
                                        {item.icon}
                                    </div>
                                    <div>
                                        <h3 className="text-xl font-extrabold text-[var(--mm-ink)] mb-1">
                                            {item.title}
                                        </h3>
                                        <p className="text-[var(--mm-body-text)] text-sm">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>

                                <span className="text-[var(--mm-teal-deep)] font-extrabold text-sm">
                                    Manage →
                                </span>
                            </Link>
                        ))}
                    </div>
                </section>
            </div>
        </main>
    );
}
