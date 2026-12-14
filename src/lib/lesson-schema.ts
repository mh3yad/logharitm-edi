import { z } from "zod";

const explanationBlock = z.object({
    type: z.literal("explanation"),
    title: z.string().optional(),
    emoji: z.string().optional(),
    content: z.string().min(1),
}).strict();

const codeBlock = z.object({
    type: z.literal("code"),
    title: z.string().optional(),
    language: z.string(),
    code: z.string(),
    output: z.string().optional(),
}).strict();

const interactiveBlock = z.object({
    type: z.literal("interactive"),
    component: z.enum([
        "variables",
        "arithmetic",
        "userInput",
        "typeConversion",
        "constants",
    ]),
    config: z.record(z.string(), z.unknown()),
}).strict();

const noteBlock = z.object({
    type: z.literal("note"),
    variant: z.enum(["info", "warning", "success"]),
    content: z.string().min(1),
}).strict();

const lessonBlock = z.discriminatedUnion("type", [
    explanationBlock,
    codeBlock,
    interactiveBlock,
    noteBlock,
]);

const lessonSection = z.object({
    title: z.string().min(1),
    emoji: z.string().optional(),
    blocks: z.array(lessonBlock).min(1),
}).strict();

export const lessonSchema = z.object({
    version: z.literal(1),
    title: z.string().min(1),
    description: z.string().optional(),
    estimatedMinutes: z.number().int().positive().optional(),
    topics: z.array(z.string()).optional(),
    sections: z.array(lessonSection).min(1),
}).strict();

export type LessonData = z.infer<typeof lessonSchema>;