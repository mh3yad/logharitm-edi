import { z } from "zod";

/* ───────────── JSON the admin pastes ─────────────
{
  "title": "كويز while loop",                    (optional)
  "timers": { "mcq": 20, "tf": 15, "code": 30 },  (optional, seconds)
  "questions": [
    { "type":"mcq",  "q":"...", "options":["a","b","c","d"], "answer":0, "explanation":"..." },
    { "type":"tf",   "q":"...", "answer":true, "explanation":"..." },
    { "type":"code", "q":"...", "code":"int i=0;\nwhile(____){}", "options":[...], "answer":1, "explanation":"..." }
  ]
}
`answer` for mcq/code = 0-based index of the correct option.
Options are shuffled in the player, so their order in the JSON doesn't matter.
*/

const options = z.array(z.string().trim().min(1).max(200)).min(2).max(4);

const common = {
    q: z.string().trim().min(1).max(500),
    explanation: z.string().trim().max(600).default(""),
};

const mcq = z.object({
    type: z.literal("mcq"),
    ...common,
    code: z.string().max(2000).optional(),
    options,
    answer: z.number().int().min(0),
});

const tf = z.object({
    type: z.literal("tf"),
    ...common,
    answer: z.boolean(),
});

const code = z.object({
    type: z.literal("code"),
    ...common,
    code: z.string().min(1).max(2000),
    options,
    answer: z.number().int().min(0),
});

const timer = (fallback: number) =>
    z.number().int().min(5).max(300).default(fallback);

export const examSchema = z
    .object({
        title: z.string().trim().min(1).max(120).optional(),
        timers: z
            .object({ mcq: timer(20), tf: timer(15), code: timer(30) })
            .default({ mcq: 20, tf: 15, code: 30 }),
        questions: z
            .array(z.discriminatedUnion("type", [mcq, tf, code]))
            .min(1)
            .max(100),
    })
    .superRefine((exam, ctx) => {
        exam.questions.forEach((q, i) => {
            if (q.type !== "tf" && q.answer >= q.options.length) {
                ctx.addIssue({
                    code: "custom",
                    path: ["questions", i, "answer"],
                    message: `answer must be between 0 and ${q.options.length - 1}`,
                });
            }
        });
    });

export type ExamContent = z.infer<typeof examSchema>;
export type ExamQuestion = ExamContent["questions"][number];
export type QType = ExamQuestion["type"];

export const QTYPES: QType[] = ["mcq", "tf", "code"];

export const TF_OPTIONS = ["صح ✅", "غلط ❌"];

export function optionsOf(q: ExamQuestion): string[] {
    return q.type === "tf" ? TF_OPTIONS : q.options;
}

/** tf: index 0 = "true", 1 = "false". */
export function correctIndex(q: ExamQuestion): number {
    return q.type === "tf" ? (q.answer ? 0 : 1) : q.answer;
}

/** What the browser may see: never the answer, never the explanation. */
export type PublicQuestion = {
    type: QType;
    q: string;
    code?: string;
    options: string[];
    timer: number; // seconds
};

export function toPublic(content: ExamContent, index: number): PublicQuestion {
    const q = content.questions[index];

    return {
        type: q.type,
        q: q.q,
        code: "code" in q ? q.code : undefined,
        options: optionsOf(q),
        timer: content.timers[q.type],
    };
}

export type AnswerRecord = {
    i: number;
    type: QType;
    choice: number; // -1 = timeout / no answer
    ok: boolean;
    points: number;
};

export type ByType = Record<QType, { ok: number; total: number }>;

export function summarize(content: ExamContent, answers: AnswerRecord[]): ByType {
    const out: ByType = {
        mcq: { ok: 0, total: 0 },
        tf: { ok: 0, total: 0 },
        code: { ok: 0, total: 0 },
    };

    content.questions.forEach((q) => {
        out[q.type].total++;
    });

    answers.forEach((a) => {
        if (a.ok) out[a.type].ok++;
    });

    return out;
}

export function countQuestions(content: unknown): number {
    const questions = (content as { questions?: unknown[] } | null)?.questions;
    return Array.isArray(questions) ? questions.length : 0;
}

export function parseExamJson(
    text: string
): { ok: true; data: ExamContent } | { ok: false; error: string } {
    let raw: unknown;

    try {
        raw = JSON.parse(
            text
                .trim()
                .replace(/^```(?:json)?/i, "")
                .replace(/```$/, "")
                .trim()
        );
    } catch (e) {
        return { ok: false, error: "Invalid JSON: " + (e as Error).message };
    }

    const result = examSchema.safeParse(raw);

    if (!result.success) {
        const message = result.error.issues
            .slice(0, 5)
            .map((issue) => `${issue.path.join(".") || "root"}: ${issue.message}`)
            .join(" | ");

        return { ok: false, error: message };
    }

    return { ok: true, data: result.data };
}
