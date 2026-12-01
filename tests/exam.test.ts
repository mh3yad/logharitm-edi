/**
 * Run:  npm run test:exams
 * Tests the exam logic (schema, scoring, admin + student server actions)
 * against an in-memory database. No real DB or network needed.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { db, reset, config } from "./fake-db";
import { setSession } from "./fake-auth";
import { examSchema, parseExamJson, summarize, type ExamContent } from "../src/lib/exam-schema";
import { judge, GRACE_S } from "../src/lib/exam-scoring";
import {
    createExam,
    saveAssignments,
    assignCourseStudents,
    resetAttempt,
} from "../src/app/dashboard/exams/actions";
import {
    startAttempt,
    beginQuestion,
    submitAnswer,
} from "../src/app/student/exams/[id]/actions";

const SAMPLE = readFileSync(new URL("../sample-exam.json", import.meta.url), "utf8");
const sample = JSON.parse(SAMPLE) as ExamContent;

/* ───────── tiny runner ───────── */
let passed = 0;
const failures: string[] = [];
async function test(name: string, fn: () => Promise<void> | void) {
    try {
        await fn();
        passed++;
        console.log("  ✓", name);
    } catch (e) {
        failures.push(name);
        console.log("  ✗", name, "\n     ", (e as Error).message.split("\n")[0]);
    }
}
async function rejects(p: Promise<unknown>, re: RegExp) {
    await assert.rejects(p, (e: Error) => re.test(e.message));
}

/* ───────── fixtures ───────── */
const admin = { id: "admin-1", name: "Admin", role: "ADMIN" };
let s1 = { id: "", name: "Sara", role: "STUDENT" };
let s2 = { id: "", name: "Omar", role: "STUDENT" };
let s3 = { id: "", name: "Laila", role: "STUDENT" };
let courseId = "";
let lessonId = "";

async function seed() {
    reset();
    await db.orm.public.User.create({ id: admin.id, name: "Admin", email: "a@x.com", passwordHash: "x", role: "ADMIN" });
    s1.id = (await db.orm.public.User.create({ name: "Sara", email: "s1@x.com", passwordHash: "x" })).id;
    s2.id = (await db.orm.public.User.create({ name: "Omar", email: "s2@x.com", passwordHash: "x" })).id;
    s3.id = (await db.orm.public.User.create({ name: "Laila", email: "s3@x.com", passwordHash: "x" })).id;
    courseId = (await db.orm.public.Course.create({ title: "C++", description: null })).id;
    lessonId = (await db.orm.public.Lesson.create({ courseId, title: "Loops", order: 1, content: {}, isPublished: true })).id;
    await db.orm.public.StudentCourse.create({ studentId: s1.id, courseId });
    await db.orm.public.StudentCourse.create({ studentId: s2.id, courseId });
}

async function adminCreate(json = SAMPLE, title = "") {
    setSession(admin);
    const fd = new FormData();
    fd.set("lessonId", lessonId);
    fd.set("title", title);
    fd.set("json", json);
    try {
        await createExam({}, fd);
    } catch (e) {
        const m = (e as Error).message.match(/NEXT_REDIRECT:\/dashboard\/exams\/(.+)$/);
        if (!m) throw e;
        return m[1];
    }
    throw new Error("expected redirect");
}

async function assign(examId: string, ids: string[]) {
    setSession(admin);
    const fd = new FormData();
    ids.forEach((i) => fd.append("studentIds", i));
    await rejects(saveAssignments(examId, fd), /NEXT_REDIRECT/);
}

const right = (q: ExamContent["questions"][number]) =>
    q.type === "tf" ? (q.answer ? 0 : 1) : q.answer;

async function run(mode: "row" | "void") {
    console.log(`\n══ update() returns: ${mode} ══`);
    const setup = async () => { await seed(); config.updateReturns = mode; };

    /* 1 ─ schema */
    await test("sample-exam.json (your 20 questions) is valid: 10 mcq / 5 tf / 5 code", async () => {
        const r = parseExamJson(SAMPLE);
        assert.ok(r.ok);
        if (r.ok) {
            const s = summarize(r.data, []);
            assert.deepEqual([s.mcq.total, s.tf.total, s.code.total], [10, 5, 5]);
        }
    });
    await test("schema rejects bad input with a clear message", async () => {
        const bad = (o: unknown) => parseExamJson(JSON.stringify(o));
        const q = { type: "mcq", q: "x", options: ["a", "b"], answer: 0 };
        assert.ok(bad({ questions: [q] }).ok);
        assert.equal(bad({ questions: [] }).ok, false);
        assert.match((bad({ questions: [{ ...q, answer: 5 }] }) as { error: string }).error, /questions\.0\.answer/);
        assert.equal(bad({ questions: [{ ...q, options: ["a"] }] }).ok, false);
        assert.equal(bad({ questions: [{ ...q, options: ["a", "b", "c", "d", "e"] }] }).ok, false);
        assert.equal(bad({ questions: [{ type: "tf", q: "x", answer: "yes" }] }).ok, false);
        assert.equal(bad({ questions: [{ type: "code", q: "x", options: ["a", "b"], answer: 0 }] }).ok, false);
        assert.equal(bad({ questions: [{ type: "essay", q: "x" }] }).ok, false);
        assert.equal(bad({ timers: { mcq: 1 }, questions: [q] }).ok, false);
        assert.equal(parseExamJson("{oops").ok, false);
        assert.ok(parseExamJson("```json\n" + JSON.stringify({ questions: [q] }) + "\n```").ok);
        const d = examSchema.parse({ questions: [q] });
        assert.deepEqual(d.timers, { mcq: 20, tf: 15, code: 30 });
    });

    /* 2 ─ scoring */
    await test("judge(): speed points, streak bonus, wrong, timeout, tampering", () => {
        const q = sample.questions[0]; // mcq, answer 0
        const tfq = sample.questions.find((x) => x.type === "tf")!;
        assert.equal(judge(q, 0, 0, 20, 0).points, 1000);
        assert.equal(judge(q, 0, 20, 20, 0).points, 500);
        assert.equal(judge(q, 0, 5, 20, 0).points, 875);
        const second = judge(q, 0, 0, 20, 1);
        assert.deepEqual([second.streak, second.bonus, second.points], [2, 100, 1100]);
        assert.equal(judge(q, 0, 0, 20, 99).bonus, 500); // capped
        const wrong = judge(q, 1, 1, 20, 4);
        assert.deepEqual([wrong.ok, wrong.points, wrong.streak, wrong.timedOut], [false, 0, 0, false]);
        const late = judge(q, 0, 20 + GRACE_S + 0.1, 20, 3);
        assert.deepEqual([late.ok, late.timedOut, late.streak, late.points], [false, true, 0, 0]);
        assert.equal(judge(q, 0, 20 + GRACE_S - 0.1, 20, 0).ok, true); // inside grace
        for (const bad of [-5, 4, 99, 1.5, NaN]) assert.equal(judge(q, bad, 1, 20, 0).pick, -1);
        assert.equal(judge(tfq, tfq.type === "tf" && tfq.answer ? 0 : 1, 1, 15, 0).ok, true);
    });

    /* 3 ─ admin: create exams */
    await test("admin creates exam from JSON only; title falls back JSON → lesson", async () => {
        await setup();
        const id = await adminCreate();
        const exam = await db.orm.public.Exam.where({ id }).first();
        assert.equal(exam?.lessonId, lessonId);
        assert.equal(exam?.title, "كويز while loop 🎮");
        const id2 = await adminCreate(JSON.stringify({ questions: sample.questions.slice(0, 2) }));
        assert.equal((await db.orm.public.Exam.where({ id: id2 }).first())?.title, "Loops");
        const id3 = await adminCreate(SAMPLE, "Custom title");
        assert.equal((await db.orm.public.Exam.where({ id: id3 }).first())?.title, "Custom title");
    });
    await test("a lesson holds a LIST of exams", async () => {
        const exams = await db.orm.public.Exam.where({ lessonId }).all();
        assert.equal(exams.length, 3);
    });
    await test("createExam: invalid JSON / unknown lesson → error, nothing saved", async () => {
        await setup();
        setSession(admin);
        const fd = (lesson: string, json: string) => { const f = new FormData(); f.set("lessonId", lesson); f.set("json", json); return f; };
        assert.match((await createExam({}, fd(lessonId, "{bad"))).error!, /Invalid JSON/);
        assert.match((await createExam({}, fd(lessonId, '{"questions":[]}'))).error!, /questions/);
        assert.match((await createExam({}, fd("not-a-lesson", SAMPLE))).error!, /Lesson not found/);
        assert.match((await createExam({}, fd("", SAMPLE))).error!, /Choose a lesson/);
        assert.equal((await db.orm.public.Exam.all()).length, 0);
    });
    await test("non-admin cannot create exams / assign / reset", async () => {
        await setup();
        setSession(s1);
        const f = new FormData(); f.set("lessonId", lessonId); f.set("json", SAMPLE);
        await rejects(createExam({}, f), /NEXT_REDIRECT:\/login/);
        await rejects(saveAssignments("x", new FormData()), /NEXT_REDIRECT:\/login/);
        await rejects(assignCourseStudents("x"), /NEXT_REDIRECT:\/login/);
        await rejects(resetAttempt("x", "y"), /NEXT_REDIRECT:\/login/);
        setSession(null);
        await rejects(createExam({}, f), /NEXT_REDIRECT:\/login/);
        assert.equal((await db.orm.public.Exam.all()).length, 0);
    });

    /* 4 ─ admin: assignments */
    await test("assign to chosen students, unassign, re-assign (no duplicates), ignore non-students", async () => {
        await setup();
        const id = await adminCreate();
        await assign(id, [s1.id, s2.id, admin.id, "ghost"]);
        let rows = await db.orm.public.ExamAssignment.where({ examId: id }).all();
        assert.deepEqual(rows.map((r) => r.studentId).sort(), [s1.id, s2.id].sort());
        await assign(id, [s1.id]); // untick s2
        rows = await db.orm.public.ExamAssignment.where({ examId: id }).all();
        assert.equal(rows.find((r) => r.studentId === s2.id)?.active, false);
        assert.equal(rows.find((r) => r.studentId === s1.id)?.active, true);
        await assign(id, [s1.id, s2.id]); // tick again
        rows = await db.orm.public.ExamAssignment.where({ examId: id }).all();
        assert.equal(rows.length, 2);
        assert.ok(rows.every((r) => r.active));
    });
    await test("'assign all students of this course' only assigns enrolled students", async () => {
        await setup();
        const id = await adminCreate();
        setSession(admin);
        await rejects(assignCourseStudents(id), /NEXT_REDIRECT/);
        const rows = await db.orm.public.ExamAssignment.where({ examId: id }).all();
        assert.deepEqual(rows.map((r) => r.studentId).sort(), [s1.id, s2.id].sort()); // s3 not enrolled
    });

    /* 5 ─ student: full play-through */
    await test("student not assigned / unassigned cannot start", async () => {
        await setup();
        const id = await adminCreate();
        await assign(id, [s1.id]);
        setSession(s3);
        await rejects(startAttempt(id), /not assigned/);
        await assign(id, [s1.id, s3.id]);
        await assign(id, [s1.id]); // s3 revoked
        setSession(s3);
        await rejects(startAttempt(id), /not assigned/);
        assert.equal((await db.orm.public.ExamAttempt.all()).length, 0);
    });

    let examId = "";
    let attemptId = "";
    await test("question sent to browser has NO answer / explanation; refresh keeps the clock", async () => {
        await setup();
        examId = await adminCreate();
        await assign(examId, [s1.id, s2.id]);
        setSession(s1);
        const st = await startAttempt(examId);
        attemptId = st.attemptId;
        const b1 = await beginQuestion(attemptId);
        const wire = JSON.stringify(b1);
        assert.ok(!/explanation/i.test(wire) && !/"answer"/.test(wire) && !/correct/i.test(wire), wire);
        const keys = Object.keys(JSON.parse(JSON.stringify(b1.question)));
        assert.ok(keys.every((k) => ["type", "q", "code", "options", "timer"].includes(k)), keys.join());
        assert.equal(b1.total, 20);
        assert.ok(b1.remainingMs <= 20000 && b1.remainingMs > 19000);
        const started = (await db.orm.public.ExamAttempt.where({ id: attemptId }).first())!.questionStartedAt!;
        await new Promise((r) => setTimeout(r, 30));
        const b2 = await beginQuestion(attemptId); // "refresh"
        const started2 = (await db.orm.public.ExamAttempt.where({ id: attemptId }).first())!.questionStartedAt!;
        assert.equal(+started, +started2, "clock must not restart on refresh");
        assert.ok(b2.remainingMs < b1.remainingMs);
    });
    await test("speed points are computed from SERVER time", async () => {
        await db.orm.public.ExamAttempt.where({ id: attemptId }).update({ questionStartedAt: new Date(Date.now() - 5000) });
        const r = await submitAnswer(attemptId, right(sample.questions[0]));
        assert.equal(r.ok, true);
        assert.ok(r.points >= 870 && r.points <= 875, String(r.points));
        assert.equal(r.correctIndex, right(sample.questions[0]));
        assert.ok(r.explanation.length > 0);
        const a = (await db.orm.public.ExamAttempt.where({ id: attemptId }).first())!;
        assert.deepEqual([a.currentIndex, a.score, a.streak, a.correctCount, a.questionStartedAt], [1, r.points, 1, 1, null]);
    });
    await test("streak bonus on 2nd correct answer in a row", async () => {
        await beginQuestion(attemptId);
        const r = await submitAnswer(attemptId, right(sample.questions[1]));
        assert.equal(r.bonus, 100);
        assert.equal(r.streak, 2);
        assert.ok(r.points >= 1090);
    });
    await test("late answer = timeout (even if the choice was right); streak resets", async () => {
        await beginQuestion(attemptId);
        await db.orm.public.ExamAttempt.where({ id: attemptId }).update({ questionStartedAt: new Date(Date.now() - 120_000) });
        const r = await submitAnswer(attemptId, right(sample.questions[2]));
        assert.deepEqual([r.ok, r.timedOut, r.points, r.streak], [false, true, 0, 0]);
    });
    await test("answer without ever calling beginQuestion = timeout (can't skip the clock)", async () => {
        const r = await submitAnswer(attemptId, right(sample.questions[3]));
        assert.equal(r.ok, false);
        assert.equal(r.timedOut, true);
    });
    await test("wrong answer = 0 points, streak 0", async () => {
        await beginQuestion(attemptId);
        const q = sample.questions[4];
        const wrong = (right(q) + 1) % (q.type === "tf" ? 2 : q.options.length);
        const r = await submitAnswer(attemptId, wrong);
        assert.deepEqual([r.ok, r.points, r.streak, r.timedOut], [false, 0, 0, false]);
        assert.equal(r.correctIndex, right(q));
    });
    await test("finish: all 20 answered → COMPLETED, totals consistent, then locked", async () => {
        for (let i = 5; i < 20; i++) {
            await beginQuestion(attemptId);
            const r = await submitAnswer(attemptId, right(sample.questions[i]));
            if (i === 19) {
                assert.equal(r.finished, true);
                assert.ok(r.byType);
                assert.deepEqual([r.byType.mcq.total, r.byType.tf.total, r.byType.code.total], [10, 5, 5]);
            } else assert.equal(r.finished, false);
        }
        const a = (await db.orm.public.ExamAttempt.where({ id: attemptId }).first())!;
        assert.equal(a.status, "COMPLETED");
        assert.ok(a.submittedAt);
        assert.equal(a.answers.length, 20);
        assert.equal(a.score, a.answers.reduce((s: number, x: { points: number }) => s + x.points, 0));
        assert.equal(a.correctCount, a.answers.filter((x: { ok: boolean }) => x.ok).length);
        assert.equal(a.correctCount, 17); // 20 − 1 wrong − 2 timeouts
        await rejects(beginQuestion(attemptId), /finished/);
        await rejects(submitAnswer(attemptId, 0), /finished/);
        await rejects(startAttempt(examId), /already completed/);
        assert.equal((await db.orm.public.ExamAttempt.all()).length, 1);
    });

    /* 6 ─ concurrency */
    await test("double-submit of the same question counts once", async () => {
        const id2 = attemptId; // reuse DB from above: s2 starts fresh
        void id2;
        setSession(s2);
        const st = await startAttempt(examId);
        await beginQuestion(st.attemptId);
        const results = await Promise.allSettled([
            submitAnswer(st.attemptId, right(sample.questions[0])),
            submitAnswer(st.attemptId, right(sample.questions[0])),
        ]);
        const ok = results.filter((r) => r.status === "fulfilled").length;
        if (mode === "row") assert.equal(ok, 1, "exactly one submit may win");
        const a = (await db.orm.public.ExamAttempt.where({ id: st.attemptId }).first())!;
        assert.equal(a.currentIndex, 1);
        assert.equal(a.answers.length, 1);
        assert.equal(a.correctCount, 1);
    });
    await test("two simultaneous startAttempt calls → one attempt row (DB unique constraint)", async () => {
        await setup();
        const id = await adminCreate();
        await assign(id, [s1.id]);
        setSession(s1);
        const [a, b] = await Promise.all([startAttempt(id), startAttempt(id)]);
        assert.equal(a.attemptId, b.attemptId);
        assert.equal((await db.orm.public.ExamAttempt.all()).length, 1);
    });
    await test("DB rejects a second attempt for the same (student, exam)", async () => {
        const row = (await db.orm.public.ExamAttempt.all())[0];
        await assert.rejects(db.orm.public.ExamAttempt.create({ examId: row.examId, studentId: row.studentId, answers: [] }));
    });

    /* 7 ─ security */
    await test("a student cannot touch another student's attempt; admin can't call student actions", async () => {
        await setup();
        const id = await adminCreate();
        await assign(id, [s1.id, s2.id]);
        setSession(s1);
        const st = await startAttempt(id);
        await beginQuestion(st.attemptId);
        setSession(s2);
        await rejects(beginQuestion(st.attemptId), /Attempt not found/);
        await rejects(submitAnswer(st.attemptId, 0), /Attempt not found/);
        setSession(admin);
        await rejects(startAttempt(id), /NEXT_REDIRECT:\/dashboard/);
        setSession(null);
        await rejects(beginQuestion(st.attemptId), /NEXT_REDIRECT:\/login/);
        const a = (await db.orm.public.ExamAttempt.where({ id: st.attemptId }).first())!;
        assert.equal(a.answers.length, 0);
    });

    /* 8 ─ resume + reset */
    await test("leaving mid-exam resumes at the same question; admin reset restarts it", async () => {
        await setup();
        const id = await adminCreate();
        await assign(id, [s1.id]);
        setSession(s1);
        const st = await startAttempt(id);
        for (let i = 0; i < 3; i++) {
            await beginQuestion(st.attemptId);
            await submitAnswer(st.attemptId, right(sample.questions[i]));
        }
        const again = await startAttempt(id);
        assert.deepEqual([again.attemptId, again.index], [st.attemptId, 3]);
        const b = await beginQuestion(st.attemptId);
        assert.equal(b.index, 3);
        const q3 = b.question;
        assert.equal(q3.q, sample.questions[3].q);

        setSession(admin);
        await rejects(resetAttempt(st.attemptId, id), /NEXT_REDIRECT/);
        const a = (await db.orm.public.ExamAttempt.where({ id: st.attemptId }).first())!;
        assert.deepEqual([a.status, a.currentIndex, a.score, a.streak, a.correctCount, a.answers.length, a.questionStartedAt, a.submittedAt], ["IN_PROGRESS", 0, 0, 0, 0, 0, null, null]);
        setSession(s1);
        assert.equal((await startAttempt(id)).index, 0);
    });
}

(async () => {
    await run("row");
    await run("void");
    console.log(`\n${passed} passed, ${failures.length} failed`);
    if (failures.length) {
        console.log("FAILED:\n - " + failures.join("\n - "));
        process.exit(1);
    }
})();
