import { correctIndex, optionsOf, type ExamQuestion } from "./exam-schema";

/** Extra seconds allowed on top of the question timer (network latency). */
export const GRACE_S = 2.5;

export type Judgement = {
    pick: number; // sanitized choice, -1 = timeout / invalid
    right: number; // index of the correct option
    ok: boolean;
    timedOut: boolean;
    streak: number;
    bonus: number;
    points: number; // includes bonus
};

/**
 * Pure scoring rule (same formula as the original game):
 *  - correct: 1000 → 500 points depending on how fast, + streak bonus (max +500)
 *  - wrong / timeout: 0 and the streak resets.
 * `elapsedSec` is measured on the SERVER, never trusted from the browser.
 */
export function judge(
    question: ExamQuestion,
    choice: number,
    elapsedSec: number,
    timerSec: number,
    prevStreak: number
): Judgement {
    let pick = Number.isInteger(choice) ? choice : -1;

    if (
        pick < 0 ||
        pick >= optionsOf(question).length ||
        elapsedSec > timerSec + GRACE_S
    ) {
        pick = -1;
    }

    const right = correctIndex(question);
    const ok = pick === right;
    const streak = ok ? prevStreak + 1 : 0;
    const bonus = ok && streak > 1 ? Math.min(streak - 1, 5) * 100 : 0;
    const points = ok
        ? Math.round(1000 * (1 - Math.min(elapsedSec / timerSec, 1) / 2)) + bonus
        : 0;

    return { pick, right, ok, timedOut: pick === -1, streak, bonus, points };
}
