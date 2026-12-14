import Link from "next/link";
import { signOut } from "@/../auth";

type StudentNavProps = {
    studentName: string;
    finishedCount: number;
    active?: "home" | "finished";
};

/** Kid-friendly sticky Megaminds-styled navigation bar for the Student Portal. */
export default function StudentNav({
    studentName,
    finishedCount,
    active = "home",
}: StudentNavProps) {
    return (
        <nav
            dir="rtl"
            className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-[var(--mm-line)] px-4 sm:px-8 py-3"
        >
            <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
                <Link href="/student" className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/logo.jpg"
                        alt="لوغاريتم"
                        className="w-10 h-10 rounded-xl shadow-sm mm-float"
                    />
                    <div>
                        <span className="font-extrabold text-lg text-[var(--mm-ink)] block leading-tight">
                            لوغاريتم للأبطال
                        </span>
                        <span className="text-xs text-[var(--mm-muted)]">
                            أهلاً يا {studentName} 🦸‍♂️
                        </span>
                    </div>
                </Link>

                <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <Link
                        href="/student"
                        className={
                            active === "home"
                                ? "mm-btn-secondary text-sm py-2 px-4"
                                : "mm-btn-ghost text-sm py-2 px-4"
                        }
                    >
                        🏠 مغامراتي
                    </Link>

                    <Link
                        href="/student/exams/finished"
                        className={
                            active === "finished"
                                ? "mm-btn-primary text-sm py-2 px-4"
                                : "mm-btn-ghost text-sm py-2 px-4"
                        }
                    >
                        🏆 المخلّصة ({finishedCount})
                    </Link>

                    <form
                        action={async () => {
                            "use server";
                            await signOut({ redirectTo: "/login" });
                        }}
                    >
                        <button
                            type="submit"
                            className="mm-btn-danger text-sm py-2 px-3.5"
                        >
                            خروج 👋
                        </button>
                    </form>
                </div>
            </div>
        </nav>
    );
}
