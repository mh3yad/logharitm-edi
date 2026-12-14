import Link from "next/link";

const links = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Courses", href: "/dashboard/courses" },
    { label: "Students", href: "/dashboard/students" },
    { label: "Parents", href: "/dashboard/parents" },
    { label: "Exams", href: "/dashboard/exams" },
];

export default function AdminNav() {
    return (
        <nav className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-[var(--mm-line)] px-4 sm:px-8 py-3">
            <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-4">
                <Link href="/dashboard" className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/logo.jpg"
                        alt="Logharitm"
                        className="w-9 h-9 rounded-xl shadow-sm"
                    />
                    <span className="font-extrabold text-[var(--mm-ink)]">
                        Logharitm{" "}
                        <span className="text-[var(--mm-orange)]">Admin</span>
                    </span>
                </Link>

                <div className="flex flex-wrap gap-2">
                    {links.map((link) => (
                        <Link
                            key={link.href}
                            href={link.href}
                            className="mm-btn-ghost text-sm py-2 px-4"
                        >
                            {link.label}
                        </Link>
                    ))}
                </div>
            </div>
        </nav>
    );
}
