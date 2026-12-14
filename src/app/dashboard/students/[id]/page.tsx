import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import ConfirmDeleteButton from "@/app/dashboard/components/ConfirmDeleteButton";
import { EditUserForm } from "@/app/dashboard/components/UserAccountForms";
import {
    assignCourse,
    deleteStudentFromDetail,
    linkParent,
    unassignCourse,
    unlinkParent,
    updateStudent,
} from "./actions";

export const instant = false;

export default async function StudentDetailsPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    await requireAdmin();

    const { id } = await params;

    const student = await db.orm.public.User
        .where({ id })
        .first();

    if (!student || student.role !== "STUDENT") {
        notFound();
    }

    const [
        allUsers,
        parentLinks,
        assignments,
        courses,
        exams,
        examAttempts,
        rawExamAssignments,
    ] = await Promise.all([
        db.orm.public.User.all(),
        db.orm.public.ParentStudent.where({ studentId: id }).all(),
        db.orm.public.StudentCourse.where({ studentId: id }).all(),
        db.orm.public.Course.all(),
        db.orm.public.Exam.all(),
        db.orm.public.ExamAttempt.where({ studentId: id }).all(),
        db.orm.public.ExamAssignment.where({ studentId: id }).all(),
    ]);

    const examAssignments = rawExamAssignments.filter((a) => a.active);

    const assignedCourseIds = new Set(assignments.map((a) => a.courseId));
    const availableCourses = courses.filter((c) => !assignedCourseIds.has(c.id));

    const linkedParentIds = new Set(parentLinks.map((l) => l.parentId));
    const parents = allUsers
        .filter((u) => u.role === "PARENT")
        .sort((a, b) => a.name.localeCompare(b.name));
    const linkedParents = parents.filter((p) => linkedParentIds.has(p.id));
    const availableParents = parents.filter((p) => !linkedParentIds.has(p.id));

    return (
        <main className="min-h-screen p-6 sm:p-8">
            <div className="max-w-5xl mx-auto space-y-8">
                <section className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                        <Link
                            href="/dashboard/students"
                            className="mm-btn-ghost text-sm py-1.5 px-3"
                        >
                            ← All students
                        </Link>

                        <h1 className="text-3xl font-extrabold text-[var(--mm-ink)] mt-3 mb-1">
                            {student.name}
                        </h1>

                        <p className="text-[var(--mm-body-text)]">
                            {student.email}
                        </p>
                    </div>

                    <form action={deleteStudentFromDetail.bind(null, id)}>
                        <ConfirmDeleteButton
                            label="Delete Student"
                            confirmMessage={`Delete student "${student.name}" and all their attempts/enrollments?`}
                        />
                    </form>
                </section>

                <section className="mm-card p-6">
                    <h2 className="text-xl font-extrabold mb-4">
                        Edit Student
                    </h2>

                    <EditUserForm
                        action={updateStudent.bind(null, id)}
                        initialName={student.name}
                        initialEmail={student.email}
                        submitLabel="Save Student"
                    />
                </section>

                <section className="mm-card p-6 space-y-4">
                    <h2 className="text-xl font-extrabold">
                        Parents ({linkedParents.length})
                    </h2>

                    {availableParents.length > 0 && (
                        <form
                            action={linkParent.bind(null, id)}
                            className="flex gap-3"
                        >
                            <select
                                name="parentId"
                                required
                                className="mm-input flex-1"
                            >
                                <option value="">Select a parent to link</option>
                                {availableParents.map((parent) => (
                                    <option key={parent.id} value={parent.id}>
                                        {parent.name} ({parent.email})
                                    </option>
                                ))}
                            </select>

                            <button
                                type="submit"
                                className="mm-btn-primary text-sm"
                            >
                                Link Parent
                            </button>
                        </form>
                    )}

                    {linkedParents.length === 0 ? (
                        <p className="text-[var(--mm-muted)]">No parents linked yet.</p>
                    ) : (
                        <div className="space-y-2">
                            {linkedParents.map((parent) => (
                                <div
                                    key={parent.id}
                                    className="border border-[var(--mm-line)] bg-[#fffcf9] rounded-2xl p-4 flex items-center justify-between gap-4"
                                >
                                    <div>
                                        <Link
                                            href={`/dashboard/parents/${parent.id}`}
                                            className="font-bold text-[var(--mm-teal-deep)] hover:underline"
                                        >
                                            {parent.name}
                                        </Link>
                                        <p className="text-sm text-[var(--mm-body-text)]">
                                            {parent.email}
                                        </p>
                                    </div>

                                    <form
                                        action={unlinkParent.bind(
                                            null,
                                            id,
                                            parent.id
                                        )}
                                    >
                                        <button
                                            type="submit"
                                            className="text-[#c93b32] text-sm font-bold hover:underline"
                                        >
                                            Unlink
                                        </button>
                                    </form>
                                </div>
                            ))}
                        </div>
                    )}
                </section>

                <section className="mm-card p-6">
                    <h2 className="text-xl font-extrabold mb-5">
                        Assign Course
                    </h2>

                    {availableCourses.length === 0 ? (
                        <p className="text-[var(--mm-muted)]">
                            No available courses to assign.
                        </p>
                    ) : (
                        <form
                            action={assignCourse.bind(null, id)}
                            className="flex gap-3"
                        >
                            <select
                                name="courseId"
                                required
                                className="mm-input flex-1"
                            >
                                <option value="">
                                    Select a course
                                </option>

                                {availableCourses.map((course) => (
                                    <option key={course.id} value={course.id}>
                                        {course.title}
                                    </option>
                                ))}
                            </select>

                            <button
                                type="submit"
                                className="mm-btn-primary text-sm"
                            >
                                Assign
                            </button>
                        </form>
                    )}
                </section>

                <section className="mm-card p-6">
                    <h2 className="text-xl font-extrabold mb-4">
                        Assigned Courses ({assignments.length})
                    </h2>

                    {assignments.length === 0 ? (
                        <p className="text-[var(--mm-muted)]">
                            No courses assigned yet.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {assignments.map((assignment) => {
                                const course = courses.find(
                                    (item) => item.id === assignment.courseId
                                );

                                return (
                                    <div
                                        key={assignment.courseId}
                                        className="border border-[var(--mm-line)] bg-[#fffcf9] rounded-2xl p-4 flex items-center justify-between gap-4"
                                    >
                                        <h3 className="font-bold">
                                            {course?.title || "Unknown course"}
                                        </h3>

                                        <form
                                            action={unassignCourse.bind(
                                                null,
                                                id,
                                                assignment.courseId
                                            )}
                                        >
                                            <button
                                                type="submit"
                                                className="text-[#c93b32] text-sm font-bold hover:underline"
                                            >
                                                Unassign
                                            </button>
                                        </form>
                                    </div>
                                );
                            })}
                        </div>
                    )}
                </section>

                <section className="mm-card p-6">
                    <h2 className="text-xl font-extrabold mb-4">
                        Exams ({examAssignments.length})
                    </h2>

                    {examAssignments.length === 0 ? (
                        <p className="text-[var(--mm-muted)]">
                            No exams assigned yet.
                        </p>
                    ) : (
                        <div className="space-y-3">
                            {examAssignments.map((assignment) => {
                                const exam = exams.find(
                                    (item) => item.id === assignment.examId
                                );

                                const attempt = examAttempts.find(
                                    (item) => item.examId === assignment.examId
                                );

                                const questions =
                                    (exam?.content as { questions?: unknown[] } | undefined)
                                        ?.questions?.length ?? 0;

                                return (
                                    <div
                                        key={assignment.examId}
                                        className="border border-[var(--mm-line)] bg-[#fffcf9] rounded-2xl p-4"
                                    >
                                        <a
                                            href={`/dashboard/exams/${assignment.examId}`}
                                            className="font-bold text-[var(--mm-teal-deep)] hover:underline"
                                        >
                                            {exam?.title || "Unknown exam"}
                                        </a>

                                        <p className="mt-2 text-[var(--mm-body-text)]">
                                            {attempt?.status === "COMPLETED"
                                                ? `Completed · Score ${attempt.score} · ${attempt.correctCount} / ${questions} correct`
                                                : attempt && attempt.currentIndex > 0
                                                    ? `In progress (${attempt.currentIndex} / ${questions})`
                                                    : "Not started"}
                                        </p>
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
