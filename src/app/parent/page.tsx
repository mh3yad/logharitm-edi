import { signOut } from "@/../auth";
import { countQuestions } from "@/lib/exam-schema";
import { requireParent } from "@/lib/guards";
import { db } from "@/lib/prisma";

export const instant = false;

export default async function ParentDashboardPage() {
    const parent = await requireParent();

    const links = await db.orm.public.ParentStudent
        .where({ parentId: parent.id })
        .all();

    const studentIds = links.map((link) => link.studentId);

    const header = (
        <nav className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-[var(--mm-line)] px-4 sm:px-8 py-3">
            <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src="/logo.jpg"
                        alt="لوغاريتم"
                        className="w-10 h-10 rounded-xl shadow-sm"
                    />
                    <div>
                        <span className="font-extrabold text-lg text-[var(--mm-ink)] block leading-tight">
                            بوابة ولي الأمر
                        </span>
                        <span className="text-xs text-[var(--mm-muted)]">
                            أهلاً بحضرتك، {parent.name} 👋
                        </span>
                    </div>
                </div>

                <form
                    action={async () => {
                        "use server";
                        await signOut({ redirectTo: "/login" });
                    }}
                >
                    <button
                        type="submit"
                        className="mm-btn-danger text-sm py-2 px-4"
                    >
                        تسجيل الخروج
                    </button>
                </form>
            </div>
        </nav>
    );

    if (studentIds.length === 0) {
        return (
            <div dir="rtl" className="min-h-screen">
                {header}
                <main className="max-w-5xl mx-auto p-6 sm:p-8">
                    <div className="mm-card p-10 text-center space-y-3">
                        <div className="text-4xl">👨‍👩‍👧‍👦</div>
                        <h1 className="text-2xl font-extrabold text-[var(--mm-ink)]">
                            مفيش طلاب مربوطين بالحساب ده لسه
                        </h1>
                        <p className="text-[var(--mm-body-text)]">
                            تقدر تتواصل مع إدارة الأكاديمية لربط حساب الطالب بحسابك.
                        </p>
                    </div>
                </main>
            </div>
        );
    }

    const [
        allUsers,
        allStudentCourses,
        allCourses,
        allExams,
        allExamAssignments,
        allExamAttempts,
    ] = await Promise.all([
        db.orm.public.User.all(),
        db.orm.public.StudentCourse.all(),
        db.orm.public.Course.all(),
        db.orm.public.Exam.all(),
        db.orm.public.ExamAssignment.all(),
        db.orm.public.ExamAttempt.all(),
    ]);

    const studentIdSet = new Set(studentIds);
    const students = allUsers
        .filter((u) => studentIdSet.has(u.id))
        .sort((a, b) => a.name.localeCompare(b.name));

    const courseById = new Map(allCourses.map((c) => [c.id, c]));
    const examById = new Map(allExams.map((e) => [e.id, e]));

    return (
        <div dir="rtl" className="min-h-screen">
            {header}

            <main className="max-w-5xl mx-auto p-6 sm:p-8 space-y-8">
                <header className="mm-card p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-2">
                        <span className="mm-eyebrow">
                            متابعة التقدم والنتائج 📊
                        </span>
                        <h1 className="text-3xl font-extrabold text-[var(--mm-ink)]">
                            أهلاً بك، {parent.name}
                        </h1>
                        <p className="text-[var(--mm-body-text)] text-sm">
                            تابع كورسات أبنائك ونتائجهم في الامتحانات أولاً بأول.
                        </p>
                    </div>

                    <span className="mm-tint-sky text-sm font-extrabold px-4 py-2 rounded-full">
                        👨‍🎓 {students.length}{" "}
                        {students.length === 1 ? "طالب" : "طلاب"}
                    </span>
                </header>

                {students.map((student) => {
                    const studentCourses = allStudentCourses.filter(
                        (sc) => sc.studentId === student.id
                    );
                    const examAssignments = allExamAssignments.filter(
                        (ea) => ea.studentId === student.id && ea.active
                    );
                    const examAttempts = allExamAttempts.filter(
                        (ea) => ea.studentId === student.id
                    );

                    const completedCount = examAssignments.filter((a) => {
                        const att = examAttempts.find(
                            (x) => x.examId === a.examId
                        );
                        return att?.status === "COMPLETED";
                    }).length;

                    const totalPoints = examAttempts
                        .filter((a) => a.status === "COMPLETED")
                        .reduce((sum, a) => sum + a.score, 0);

                    return (
                        <section key={student.id} className="space-y-4">
                            <div className="mm-card-soft p-6 flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-2xl font-extrabold text-[var(--mm-ink)]">
                                        🦸‍♂️ {student.name}
                                    </h2>
                                    <p className="text-[var(--mm-muted)] text-sm mt-1">
                                        {student.email}
                                    </p>
                                </div>

                                <div className="flex flex-wrap gap-2">
                                    <span className="mm-tint-sky text-xs font-extrabold px-3 py-1.5 rounded-full">
                                        📚 {studentCourses.length} كورسات
                                    </span>
                                    <span className="mm-tint-green text-xs font-extrabold px-3 py-1.5 rounded-full">
                                        ✅ {completedCount} /{" "}
                                        {examAssignments.length} امتحان
                                    </span>
                                    <span className="mm-tint-orange text-xs font-extrabold px-3 py-1.5 rounded-full">
                                        ⭐ {totalPoints} نقطة
                                    </span>
                                </div>
                            </div>

                            <div className="mm-card p-6 space-y-4">
                                <h3 className="text-xl font-extrabold text-[var(--mm-ink)]">
                                    الكورسات المسجل بها ({studentCourses.length})
                                </h3>

                                {studentCourses.length === 0 ? (
                                    <p className="text-[var(--mm-muted)]">
                                        لا توجد كورسات مسجلة بعد.
                                    </p>
                                ) : (
                                    <div className="grid gap-3 md:grid-cols-2">
                                        {studentCourses.map((assignment) => {
                                            const course = courseById.get(
                                                assignment.courseId
                                            );
                                            return (
                                                <div
                                                    key={assignment.courseId}
                                                    className="border border-[var(--mm-line)] bg-[#fffcf9] rounded-2xl p-4"
                                                >
                                                    <h4 className="font-extrabold text-[var(--mm-ink)]">
                                                        📘{" "}
                                                        {course?.title ??
                                                            "كورس"}
                                                    </h4>
                                                    {course?.description && (
                                                        <p className="text-sm text-[var(--mm-body-text)] mt-1">
                                                            {course.description}
                                                        </p>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>

                            <div className="mm-card p-6 space-y-4">
                                <h3 className="text-xl font-extrabold text-[var(--mm-ink)]">
                                    الامتحانات والنتائج ({examAssignments.length})
                                </h3>

                                {examAssignments.length === 0 ? (
                                    <p className="text-[var(--mm-muted)]">
                                        لا توجد امتحانات مسندة بعد.
                                    </p>
                                ) : (
                                    <div className="space-y-3">
                                        {examAssignments.map((assignment) => {
                                            const exam = examById.get(
                                                assignment.examId
                                            );
                                            const attempt = examAttempts.find(
                                                (a) =>
                                                    a.examId ===
                                                    assignment.examId
                                            );
                                            const total = countQuestions(
                                                exam?.content
                                            );
                                            const isDone =
                                                attempt?.status === "COMPLETED";

                                            return (
                                                <div
                                                    key={assignment.examId}
                                                    className="border border-[var(--mm-line)] bg-[#fffcf9] rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
                                                >
                                                    <div>
                                                        <h4 className="font-extrabold text-[var(--mm-ink)]">
                                                            🎮{" "}
                                                            {exam?.title ??
                                                                "امتحان"}
                                                        </h4>
                                                        {attempt?.submittedAt && (
                                                            <p className="text-xs text-[var(--mm-muted)] mt-1">
                                                                تاريخ الإتمام:{" "}
                                                                {new Date(
                                                                    attempt.submittedAt
                                                                ).toLocaleString(
                                                                    "ar-EG"
                                                                )}
                                                            </p>
                                                        )}
                                                    </div>

                                                    <span
                                                        className={
                                                            isDone
                                                                ? "mm-tint-green text-xs font-extrabold px-3.5 py-1.5 rounded-full"
                                                                : attempt &&
                                                                    attempt.currentIndex >
                                                                        0
                                                                  ? "mm-tint-orange text-xs font-extrabold px-3.5 py-1.5 rounded-full"
                                                                  : "mm-tint-sky text-xs font-extrabold px-3.5 py-1.5 rounded-full"
                                                        }
                                                    >
                                                        {isDone
                                                            ? `مكتمل · ${attempt.score} نقطة · ${attempt.correctCount} / ${total} صح`
                                                            : attempt &&
                                                                attempt.currentIndex >
                                                                    0
                                                              ? `قيد الحل (${attempt.currentIndex} / ${total})`
                                                              : "لم يبدأ بعد"}
                                                    </span>
                                                </div>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        </section>
                    );
                })}
            </main>
        </div>
    );
}
