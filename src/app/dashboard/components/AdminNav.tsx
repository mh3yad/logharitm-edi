import Link from "next/link";

const links = [
    { label: "Dashboard", href: "/dashboard" },
    { label: "Courses", href: "/dashboard/courses" },
    { label: "Students", href: "/dashboard/students" },
    { label: "Exams", href: "/dashboard/exams" },
    { label: "QuizResult", href: "/dashboard/quiz-results" },
];

export default function AdminNav() {
    return (
        <nav className="bg-white border-b px-8 py-4">
            <div className="max-w-5xl mx-auto flex gap-6">
                {links.map((link) => (
                    <Link
                        key={link.href}
                        href={link.href}
                        className="text-gray-700 font-medium hover:text-blue-600"
                    >
                        {link.label}
                    </Link>
                ))}
            </div>
        </nav>
    );
}