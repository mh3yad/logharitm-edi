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
        <main className="min-h-screen bg-gray-100 p-8">
            <div className="max-w-3xl mx-auto space-y-6">
                <h1 className="text-3xl font-bold">New Exam</h1>

                <section className="bg-white p-6 rounded-xl shadow">
                    <ExamForm
                        courses={courseOptions}
                        defaultLessonId={lessonId}
                    />
                </section>
            </div>
        </main>
    );
}
