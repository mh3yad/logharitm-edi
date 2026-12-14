import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/prisma";
import { requireAdmin } from "@/lib/guards";
import { getCourseLessonOptions, toDatetimeLocal } from "@/lib/admin-exams";
import ExamForm from "../../ExamForm";
import { updateExam } from "../../actions";

export const instant = false;

export default async function EditExamPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    await requireAdmin();

    const { id } = await params;

    const [exam, courseOptions] = await Promise.all([
        db.orm.public.Exam.where({ id }).first(),
        getCourseLessonOptions(),
    ]);

    if (!exam) {
        notFound();
    }

    const dueAtLocal = toDatetimeLocal(exam.dueAt);

    return (
        <main className="min-h-screen p-6 sm:p-8">
            <div className="max-w-3xl mx-auto space-y-6">
                <div>
                    <Link
                        href={`/dashboard/exams/${id}`}
                        className="mm-btn-ghost text-sm py-1.5 px-3"
                    >
                        ← Back to Exam
                    </Link>

                    <h1 className="text-3xl font-extrabold text-[var(--mm-ink)] mt-3">
                        Edit Exam: {exam.title}
                    </h1>
                </div>

                <section className="mm-card p-6">
                    <ExamForm
                        courses={courseOptions}
                        action={updateExam.bind(null, id)}
                        submitLabel="Save Exam Changes"
                        initialValues={{
                            lessonId: exam.lessonId,
                            title: exam.title,
                            dueAt: dueAtLocal,
                            json: JSON.stringify(exam.content, null, 2),
                        }}
                    />
                </section>
            </div>
        </main>
    );
}
