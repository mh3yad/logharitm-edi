"use client";

import { useState } from "react";

type CourseOption = {
    id: string;
    title: string;
    lessons: { id: string; title: string }[];
};

export default function CourseLessonSelect({
    courses,
    defaultLessonId,
}: {
    courses: CourseOption[];
    defaultLessonId?: string;
}) {
    // If we arrive with ?lessonId=..., preselect its course too
    const initialCourseId =
        courses.find((c) => c.lessons.some((l) => l.id === defaultLessonId))?.id ?? "";

    const [courseId, setCourseId] = useState(initialCourseId);
    const [lessonId, setLessonId] = useState(
        initialCourseId ? (defaultLessonId ?? "") : ""
    );

    const lessons = courses.find((c) => c.id === courseId)?.lessons ?? [];

    const selectClass =
        "w-full border rounded-lg p-3 bg-white disabled:bg-gray-100";

    return (
        <div className="space-y-4">
            <div>
                <label className="block mb-2 font-medium">Course</label>
                <select
                    className={selectClass}
                    value={courseId}
                    required
                    onChange={(e) => {
                        setCourseId(e.target.value);
                        setLessonId("");
                    }}
                >
                    <option value="">Select a course</option>
                    {courses.map((c) => (
                        <option key={c.id} value={c.id}>
                            {c.title}
                        </option>
                    ))}
                </select>
            </div>

            <div>
                <label className="block mb-2 font-medium">Lesson</label>
                <select
                    name="lessonId"
                    className={selectClass}
                    value={lessonId}
                    required
                    disabled={!courseId}
                    onChange={(e) => setLessonId(e.target.value)}
                >
                    <option value="">
                        {courseId ? "Select a lesson" : "Select a course first"}
                    </option>
                    {lessons.map((l) => (
                        <option key={l.id} value={l.id}>
                            {l.title}
                        </option>
                    ))}
                </select>
            </div>
        </div>
    );
}