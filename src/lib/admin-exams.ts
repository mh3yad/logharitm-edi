import { db } from "@/lib/prisma";

export type CourseLessonOption = {
    id: string;
    title: string;
    lessons: { id: string; title: string }[];
};

/** Loads courses with their ordered lessons for exam create/edit dropdowns. */
export async function getCourseLessonOptions(): Promise<CourseLessonOption[]> {
    const [lessons, courses] = await Promise.all([
        db.orm.public.Lesson.all(),
        db.orm.public.Course.all(),
    ]);

    return [...courses]
        .sort((a, b) => a.title.localeCompare(b.title))
        .map((course) => ({
            id: course.id,
            title: course.title,
            lessons: lessons
                .filter((l) => l.courseId === course.id)
                .sort((a, b) => a.order - b.order)
                .map((l) => ({ id: l.id, title: `${l.order}. ${l.title}` })),
        }))
        .filter((c) => c.lessons.length > 0);
}

/** Formats a Date for `<input type="datetime-local">` in local time. */
export function toDatetimeLocal(date: Date | null | undefined): string {
    if (!date) return "";
    const d = new Date(date);
    return new Date(d.getTime() - d.getTimezoneOffset() * 60_000)
        .toISOString()
        .slice(0, 16);
}
