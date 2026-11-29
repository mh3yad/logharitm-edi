import { z } from "zod";

/* ───────────── JSON the admin pastes ─────────────
{
  "title": "كويز while loop",                  (optional)
  "timers": { "mcq": 20, "tf": 15, "code": 30 }, (optional, seconds)
  "questions": [
    { "type":"mcq",  "q":"...", "options":["a","b","c","d"], "answer":0, "explanation":"..." },
    { "type":"tf",   "q":"...", "answer":true, "explanation":"..." },
    { "type":"code", "q":"...", "code":"int i=0;\nwhile(____){}", "options":[...], "answer":1, "explanation":"..." }
  ]
}
`answer` for mcq/code = 0-based index of the correct option.
Options are shuffled in the player, so order in JSON doesn't matter.
*/

const options = z.array(z.string().trim().min(1).max(200)).min(2).max(4);
const common = {
  q: z.string().trim().min(1).max(500),
  explanation: z.string().trim().max(600).default(""),
};

const mcq = z.object({
  type: z.literal("mcq"),
  ...common,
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

const timer = (d: number) => z.number().int().min(5).max(300).default(d);

export const quizSchema = z
  .object({
    title: z.string().trim().min(1).max(120).optional(),
    timers: z
      .object({ mcq: timer(20), tf: timer(15), code: timer(30) })
      .default({ mcq: 20, tf: 15, code: 30 }),
    questions: z.array(z.discriminatedUnion("type", [mcq, tf, code])).min(1).max(100),
  })
  .superRefine((quiz, ctx) => {
    quiz.questions.forEach((q, i) => {
      if (q.type !== "tf" && q.answer >= q.options.length) {
        ctx.addIssue({
          code: "custom",
          path: ["questions", i, "answer"],
          message: `answer must be between 0 and ${q.options.length - 1}`,
        });
      }
    });
  });

export type QuizContent = z.infer<typeof quizSchema>;
export type QuizQuestion = QuizContent["questions"][number];
export type QType = QuizQuestion["type"];

export const TYPE_LABELS: Record<QType, string> = {
  mcq: "اختيار من متعدد",
  tf: "صح أو غلط",
  code: "أكمل الكود",
};

export const TF_OPTIONS = ["صح ✅", "غلط ❌"];

export function optionsOf(q: QuizQuestion): string[] {
  return q.type === "tf" ? TF_OPTIONS : q.options;
}
/** tf: index 0 = "true", 1 = "false" */
export function correctIndex(q: QuizQuestion): number {
  return q.type === "tf" ? (q.answer ? 0 : 1) : q.answer;
}

/** What the browser is allowed to see: never the answer or explanation. */
export type PublicQuestion = {
  type: QType;
  q: string;
  code?: string;
  options: string[];
  timer: number; // seconds
};
export function toPublic(content: QuizContent, index: number): PublicQuestion {
  const q = content.questions[index];
  return {
    type: q.type,
    q: q.q,
    code: q.type === "code" ? q.code : undefined,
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

export function summarize(content: QuizContent, answers: AnswerRecord[]): ByType {
  const out: ByType = {
    mcq: { ok: 0, total: 0 },
    tf: { ok: 0, total: 0 },
    code: { ok: 0, total: 0 },
  };
  content.questions.forEach((q) => out[q.type].total++);
  answers.forEach((a) => {
    if (a.ok) out[a.type].ok++;
  });
  return out;
}

export function parseQuizJson(
  text: string,
): { ok: true; data: QuizContent } | { ok: false; error: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(text.trim().replace(/^```(?:json)?/i, "").replace(/```$/, "").trim());
  } catch (e) {
    return { ok: false, error: "Invalid JSON: " + (e as Error).message };
  }
  const r = quizSchema.safeParse(raw);
  if (!r.success) {
    const msg = r.error.issues
      .slice(0, 5)
      .map((i) => `${i.path.join(".") || "root"}: ${i.message}`)
      .join(" | ");
    return { ok: false, error: msg };
  }
  return { ok: true, data: r.data };
}
