import { requireAdmin } from "@/lib/guards";
import { getCourseLessonOptions } from "@/lib/admin-exams";
import ExamForm from "../ExamForm";

export const instant = false;

export default async function NewExamPage({
    searchParams,
}: {
    searchParams: Promise<{ lessonId?: string }>;
}) {
    await requireAdmin();

    const [{ lessonId }, courseOptions] = await Promise.all([
        searchParams,
        getCourseLessonOptions(),
    ]);

    return (
        <main className="min-h-screen p-6 sm:p-8">
            <div className="max-w-3xl mx-auto space-y-6">
                <h1 className="text-3xl font-extrabold text-[var(--mm-ink)]">
                    New Exam
                </h1>

                <section className="mm-card p-6">
                    <ExamForm
                        courses={courseOptions}
                        defaultLessonId={lessonId}
                    />
                </section>
            </div>
        </main>
    );
}
