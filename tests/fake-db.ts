/**
 * In-memory stand-in for `db` from src/lib/prisma.ts.
 * It mimics ONLY the ORM calls this project uses:
 *   db.orm.public.<Model>.all()
 *   db.orm.public.<Model>.where({...}).first() / .all() / .update({...})
 *   db.orm.public.<Model>.create({...})
 * Unique / primary-key constraints are enforced like Postgres would.
 */

/* eslint-disable @typescript-eslint/no-explicit-any */

export type User = { id: string; name: string; email: string; passwordHash: string; role: string; createdAt: Date };
export type Course = { id: string; title: string; description: string | null; createdAt: Date };
export type StudentCourse = { studentId: string; courseId: string; assignedAt: Date };
export type Lesson = { id: string; courseId: string; title: string; order: number; content: any; isPublished: boolean; createdAt: Date; updatedAt: Date };
export type QuizAttempt = { id: string; studentId: string; lessonId: string; score: number; totalQuestions: number; answers: any; submittedAt: Date };
export type Exam = { id: string; lessonId: string; title: string; content: any; createdAt: Date };
export type ExamAssignment = { examId: string; studentId: string; active: boolean; assignedAt: Date };
export type ExamAttempt = {
    id: string; examId: string; studentId: string; status: string; currentIndex: number;
    questionStartedAt: Date | null; score: number; streak: number; correctCount: number;
    answers: any; startedAt: Date; submittedAt: Date | null;
};

/** "row": update() returns the row (or null when nothing matched). "void": returns undefined. */
export const config = { updateReturns: "row" as "row" | "void" };

let counter = 0;
const uuid = () => `00000000-0000-4000-8000-${String(++counter).padStart(12, "0")}`;

class Query<R extends Record<string, any>> {
    constructor(private t: Table<R>, private filter: Partial<R>) {}
    private match() {
        return this.t.rows.filter((r) =>
            Object.entries(this.filter).every(([k, v]) => r[k] === v)
        );
    }
    async first(): Promise<R | null> {
        const r = this.match()[0];
        return r ? structuredClone(r) : null;
    }
    async all(): Promise<R[]> {
        return this.match().map((r) => structuredClone(r));
    }
    async update(data: Partial<R>): Promise<R | null | undefined> {
        const row = this.match()[0];
        if (!row) return config.updateReturns === "void" ? undefined : null;
        Object.assign(row, structuredClone(data));
        return config.updateReturns === "void" ? undefined : structuredClone(row);
    }
}

class Table<R extends Record<string, any>> {
    rows: R[] = [];
    constructor(
        private key: string[],          // primary key columns
        private uniques: string[][],    // extra unique constraints
        private defaults: () => Partial<R>
    ) {}
    all() { return Promise.resolve(this.rows.map((r) => structuredClone(r))); }
    where(filter: Partial<R>) { return new Query(this, filter); }
    async create(data: Partial<R>): Promise<R> {
        const row: any = { ...this.defaults(), ...structuredClone(data) };
        for (const cols of [this.key, ...this.uniques]) {
            if (this.rows.some((r) => cols.every((c) => r[c] === row[c]))) {
                throw new Error(`unique constraint violation (${cols.join(", ")})`);
            }
        }
        this.rows.push(row);
        return structuredClone(row);
    }
}

const now = () => new Date();

const tables = {
    User: new Table<User>(["id"], [["email"]], () => ({ id: uuid(), role: "STUDENT", createdAt: now() })),
    Course: new Table<Course>(["id"], [], () => ({ id: uuid(), createdAt: now() })),
    StudentCourse: new Table<StudentCourse>(["studentId", "courseId"], [], () => ({ assignedAt: now() })),
    Lesson: new Table<Lesson>(["id"], [["courseId", "order"]], () => ({ id: uuid(), isPublished: false, createdAt: now(), updatedAt: now() })),
    QuizAttempt: new Table<QuizAttempt>(["id"], [], () => ({ id: uuid(), submittedAt: now() })),
    Exam: new Table<Exam>(["id"], [], () => ({ id: uuid(), createdAt: now() })),
    ExamAssignment: new Table<ExamAssignment>(["examId", "studentId"], [], () => ({ active: true, assignedAt: now() })),
    ExamAttempt: new Table<ExamAttempt>(["id"], [["studentId", "examId"]], () => ({
        id: uuid(), status: "IN_PROGRESS", currentIndex: 0, questionStartedAt: null,
        score: 0, streak: 0, correctCount: 0, startedAt: now(), submittedAt: null,
    })),
};

export const db = { orm: { public: tables } };

export function reset() {
    for (const t of Object.values(tables)) (t as Table<any>).rows = [];
    counter = 0;
    config.updateReturns = "row";
}
