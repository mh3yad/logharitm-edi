import { auth, signOut } from "@/../auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export const instant = false;

const dashboardItems = [
    {
        title: "Courses",
        description: "Create and manage courses and lessons.",
        href: "/dashboard/courses",
        icon: "📚",
    },
    {
        title: "Students",
        description: "Add students and manage their courses.",
        href: "/dashboard/students",
        icon: "👨‍🎓",
    },
    {
        title: "Exams",
        description: "Create exams for lessons and assign them to students.",
        href: "/dashboard/exams",
        icon: "🎮",
    },
];

export default async function DashboardPage() {
    const session = await auth();

    if (!session?.user) {
        redirect("/login");
    }

    if (session.user.role !== "ADMIN") {
        redirect("/login");
    }

    return (
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-5xl mx-auto space-y-8">

                {/* Header */}
                <div className="bg-white rounded-xl shadow p-8">
                    <div className="flex justify-between items-center">
                        <div>
                            <h1 className="text-3xl font-bold mb-3">
                                Logharitm Dashboard
                            </h1>

                            <p className="text-gray-600">
                                Welcome, {session.user.name}
                            </p>

                            <p className="text-sm text-gray-500 mt-1">
                                Role: {session.user.role}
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
                                className="bg-red-600 text-white px-5 py-2 rounded-lg hover:bg-red-700"
                            >
                                Logout
                            </button>
                        </form>
                    </div>
                </div>

                {/* Navigation */}
                <section>
                    <h2 className="text-2xl font-bold mb-5">
                        Management
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {dashboardItems.map((item) => (
                            <Link
                                key={item.href}
                                href={item.href}
                                className="bg-white rounded-xl shadow p-6 hover:shadow-lg transition"
                            >
                                <div className="text-4xl mb-4">
                                    {item.icon}
                                </div>

                                <h3 className="text-xl font-bold mb-2">
                                    {item.title}
                                </h3>

                                <p className="text-gray-600">
                                    {item.description}
                                </p>

                                <span className="inline-block mt-5 text-blue-600 font-medium">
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