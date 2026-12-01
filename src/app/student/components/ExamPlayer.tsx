"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import "./exam.css";
import {
    beginQuestion,
    startAttempt,
    submitAnswer,
} from "@/app/student/exams/[id]/actions";

type QType = "mcq" | "tf" | "code";
type ByType = Record<QType, { ok: number; total: number }>;
type PQ = { type: QType; q: string; code?: string; options: string[]; timer: number };
type Feedback = Awaited<ReturnType<typeof submitAnswer>>;
type Screen = "intro" | "hello" | "loading" | "question" | "result" | "error";

export type ExamPlayerProps = {
    examId: string;
    title: string;
    name: string;
    backHref: string;
    total: number;
    initial: {
        status: "NONE" | "IN_PROGRESS" | "COMPLETED";
        attemptId: string | null;
        index: number;
        score: number;
        streak: number;
        correct: number;
        byType: ByType;
    };
};

const TN: Record<QType, string> = {
    mcq: "اختيار من متعدد",
    tf: "صح أو غلط",
    code: "أكمل الكود",
};
const SHAPES = ["▲", "◆", "●", "■"];
const EMOJIS = ["🎉", "⭐", "✨", "🎊", "💙"];
const TYPES: QType[] = ["mcq", "tf", "code"];

function shuffled(n: number) {
    const a = Array.from({ length: n }, (_, i) => i);
    for (let i = n - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
}

export default function ExamPlayer(p: ExamPlayerProps) {
    const [screen, setScreen] = useState<Screen>(
        p.initial.status === "COMPLETED" ? "result" : "intro"
    );
    const [attemptId, setAttemptId] = useState(p.initial.attemptId);
    const [score, setScore] = useState(p.initial.score);
    const [streak, setStreak] = useState(p.initial.streak);
    const [correct, setCorrect] = useState(p.initial.correct);
    const [byType, setByType] = useState<ByType>(p.initial.byType);
    const [index, setIndex] = useState(p.initial.index);
    const [q, setQ] = useState<PQ | null>(null);
    const [order, setOrder] = useState<number[]>([]);
    const [leftMs, setLeftMs] = useState(1);
    const [picked, setPicked] = useState<number | null>(null);
    const [fb, setFb] = useState<Feedback | null>(null);
    const [cd, setCd] = useState(3);
    const [starting, setStarting] = useState(false);

    const deadline = useRef(0);
    const rootRef = useRef<HTMLDivElement>(null);

    /* ── ask the server for the current question ── */
    const load = useCallback(async (id: string) => {
        setScreen("loading");

        try {
            const r = await beginQuestion(id);

            setQ(r.question);
            setIndex(r.index);
            setOrder(
                r.question.type === "tf"
                    ? [0, 1]
                    : shuffled(r.question.options.length)
            );
            setPicked(null);
            setFb(null);
            deadline.current = Date.now() + r.remainingMs;
            setLeftMs(r.remainingMs);
            setScreen("question");
        } catch {
            setScreen("error");
        }
    }, []);

    /* ── intro → start (creates / resumes the single attempt) ── */
    async function start() {
        setStarting(true);

        try {
            const s = await startAttempt(p.examId);

            setAttemptId(s.attemptId);
            setScore(s.score);
            setStreak(s.streak);
            setCorrect(s.correct);
            setIndex(s.index);
            setCd(3);
            setScreen("hello");
        } catch {
            setScreen("error");
        } finally {
            setStarting(false);
        }
    }

    /* ── 3·2·1 welcome ── */
    useEffect(() => {
        if (screen !== "hello" || !attemptId) return;

        let n = 3;

        const t = setInterval(() => {
            n--;

            if (n > 0) {
                setCd(n);
            } else {
                clearInterval(t);
                void load(attemptId);
            }
        }, 1000);

        return () => clearInterval(t);
    }, [screen, attemptId, load]);

    /* ── answer (pos = button position, -1 = time ran out) ── */
    const answer = useCallback(
        async (pos: number) => {
            if (!attemptId || picked !== null) return;

            const original = pos >= 0 ? order[pos] : -1;

            setPicked(original);

            try {
                const r = await submitAnswer(attemptId, original);

                setFb(r);
                setScore(r.score);
                setStreak(r.streak);
                setCorrect(r.correct);

                if (r.byType) setByType(r.byType);
            } catch {
                setScreen("error");
            }
        },
        [attemptId, picked, order]
    );

    /* ── countdown bar ── */
    useEffect(() => {
        if (screen !== "question" || picked !== null) return;

        const t = setInterval(() => {
            const left = deadline.current - Date.now();

            if (left <= 0) {
                clearInterval(t);
                setLeftMs(0);
                void answer(-1);
            } else {
                setLeftMs(left);
            }
        }, 100);

        return () => clearInterval(t);
    }, [screen, picked, answer]);

    /* ── keys 1–4 ── */
    useEffect(() => {
        if (screen !== "question") return;

        const onKey = (e: KeyboardEvent) => {
            const k = parseInt(e.key, 10) - 1;

            if (k >= 0 && k < order.length) void answer(k);
        };

        document.addEventListener("keydown", onKey);

        return () => document.removeEventListener("keydown", onKey);
    }, [screen, order, answer]);

    /* ── confetti on a good result ── */
    useEffect(() => {
        if (screen !== "result" || correct / p.total < 0.5 || !rootRef.current) return;

        const root = rootRef.current;
        const made: HTMLSpanElement[] = [];

        for (let i = 0; i < 36; i++) {
            const s = document.createElement("span");

            s.className = "cf";
            s.textContent = EMOJIS[i % EMOJIS.length];
            s.style.left = Math.random() * 100 + "vw";
            s.style.animationDuration = 3 + Math.random() * 3 + "s";
            s.style.animationDelay = Math.random() * 1.5 + "s";

            root.appendChild(s);
            made.push(s);
        }

        const t = setTimeout(() => made.forEach((s) => s.remove()), 8000);

        return () => {
            clearTimeout(t);
            made.forEach((s) => s.remove());
        };
    }, [screen, correct, p.total]);

    const counts = TYPES.map((t) => [t, byType[t].total] as const).filter(
        ([, n]) => n > 0
    );

    const pct = correct / p.total;
    const rank =
        pct >= 0.85
            ? "🏆 أسطورة"
            : pct >= 0.7
                ? "🥇 محترف"
                : pct >= 0.5
                    ? "🥈 كويس جدًا"
                    : "🥉 كمّل وهتوصل";

    /* ═══════════ screens ═══════════ */
    let body: React.ReactNode = null;

    if (screen === "intro") {
        const resuming = p.initial.status === "IN_PROGRESS" && p.initial.index > 0;

        body = (
            <div className="box a">
                <Image className="logo" alt="logo" src="/logo.jpg" width={96} height={96} priority />
                <h1>{p.title}</h1>

                <p className="mut">
                    {p.total} سؤال: {counts.map(([t, n]) => `${n} ${TN[t]}`).join(" · ")}
                    <br />
                    كل سؤال له وقت، وكل ما تجاوب أسرع تاخد نقط أكتر ⚡
                </p>

                <p>أهلاً يا {p.name} 👋</p>

                {resuming && (
                    <p className="mut">
                        إنت وقفت عند السؤال {p.initial.index + 1} — هنكمّل من هناك.
                    </p>
                )}

                <button onClick={start} disabled={starting}>
                    {resuming ? "كمّل الامتحان 🚀" : "يلا نبدأ 🚀"}
                </button>

                <p style={{ marginTop: 14 }}>
                    <Link className="mut" href={p.backHref}>
                        رجوع
                    </Link>
                </p>
            </div>
        );
    } else if (screen === "hello") {
        body = (
            <div className="box">
                <p className="mut">✨ أهلاً بيك يا ✨</p>
                <div className="nm">{p.name}</div>
                <div className="wave">👋</div>
                <div className="cd" key={cd}>{cd}</div>
                <p className="mut">استعد.. الامتحان هيبدأ</p>
            </div>
        );
    } else if (screen === "loading") {
        body = (
            <div className="box">
                <div className="wave">⏳</div>
            </div>
        );
    } else if (screen === "error") {
        body = (
            <div className="box">
                <p className="err">حصلت مشكلة في الاتصال 😕</p>
                <button onClick={() => (attemptId ? load(attemptId) : start())}>
                    حاول تاني
                </button>
            </div>
        );
    } else if (screen === "question" && q) {
        const frac = Math.max(0, Math.min(1, leftMs / (q.timer * 1000)));
        const barColor = frac < 0.3 ? "var(--r)" : frac < 0.6 ? "var(--y)" : "var(--g)";
        const last = index === p.total - 1;

        body = (
            <>
                <div className="hud">
                    <span className="chip">👤 {p.name}</span>
                    <span className="chip">⭐ <b>{score}</b></span>
                    <span className="chip">{streak > 1 ? `🔥 ${streak} متتالي` : "🎯"}</span>
                    <span className="chip" dir="ltr">{index + 1} / {p.total}</span>
                </div>

                <div className="tbar">
                    <i style={{ width: frac * 100 + "%", background: barColor }} />
                </div>

                <div className="qc a" key={index}>
                    <div className="tn">{Math.ceil(leftMs / 1000)}</div>
                    <span className="tag">{TN[q.type]}</span>
                    <h2>{q.q}</h2>
                    {q.code && <pre>{q.code}</pre>}
                </div>

                <div className="opts">
                    {order.map((original, k) => {
                        let state = "";

                        if (fb) {
                            state =
                                original === fb.correctIndex
                                    ? " right"
                                    : original === picked
                                        ? " wrong"
                                        : " dim";
                        }

                        return (
                            <button
                                key={original}
                                className={`opt o${k}${q.type === "tf" ? " ar" : ""}${state}`}
                                disabled={picked !== null}
                                onClick={() => void answer(k)}
                            >
                                <s>{SHAPES[k]}</s>
                                <span>{q.options[original]}</span>
                            </button>
                        );
                    })}
                </div>

                {fb && (
                    <div className={`fb ${fb.ok ? "ok" : "no"}`}>
                        <div className="pts">
                            {fb.ok
                                ? `✅ صح! +${fb.points}`
                                : fb.timedOut
                                    ? "⏰ الوقت خلص"
                                    : "❌ غلط"}
                        </div>

                        {fb.bonus > 0 && <div>🔥 بونص تتابع +{fb.bonus}</div>}

                        <p>{fb.explanation}</p>

                        <button
                            autoFocus
                            onClick={() =>
                                fb.finished
                                    ? setScreen("result")
                                    : attemptId && load(attemptId)
                            }
                        >
                            {last ? "شوف النتيجة 🏆" : "التالي ▶"}
                        </button>
                    </div>
                )}
            </>
        );
    } else if (screen === "result") {
        body = (
            <div className="box cert a">
                <Image className="logo" alt="logo" src="/logo.jpg" width={96} height={96} />
                <p className="mut">🎓 شهادة إنجاز · {p.title}</p>
                <div className="nm">{p.name}</div>
                <div className="rank">{rank}</div>
                <div className="sc">{score}</div>
                <p className="mut">نقطة · {correct} من {p.total} إجابات صح</p>

                <div className="pills">
                    {counts.map(([t, n]) => (
                        <span className="chip" key={t}>
                            {TN[t]}: {byType[t].ok}/{n}
                        </span>
                    ))}
                </div>

                <Link className="btn" href={p.backHref}>
                    رجوع للوحة الطالب
                </Link>
            </div>
        );
    }

    return (
        <div className="lq" dir="rtl" lang="ar" ref={rootRef}>
            <div className="app">{body}</div>
        </div>
    );
}
