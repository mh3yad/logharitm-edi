"use client";

import { useEffect, useState } from "react";

type LessonBlock = {
    type: string;
    [key: string]: unknown;
};

type LessonSection = {
    title: string;
    emoji?: string;
    blocks: LessonBlock[];
};

type LessonContent = {
    title: string;
    description?: string;
    estimatedMinutes?: number;
    topics?: string[];
    sections: LessonSection[];
};

const NOTE_STYLES: Record<string, { box: string; icon: string }> = {
    info: {
        box: "bg-[#e4f1fa] border-r-4 border-[#1fa8c9] text-[#174e5e]",
        icon: "💡",
    },
    warning: {
        box: "bg-[#ffecde] border-r-4 border-[#ff6b3d] text-[#6e2d15]",
        icon: "⚠️",
    },
    success: {
        box: "bg-[#e5f3e6] border-r-4 border-[#46b36a] text-[#1f5c35]",
        icon: "✅",
    },
};

function BlockView({ block }: { block: LessonBlock }) {
    if (block.type === "explanation") {
        return (
            <div className="flex gap-3 items-start bg-[#fffcf9] border border-[var(--mm-line)] rounded-2xl p-4">
                <span className="text-2xl shrink-0">
                    {typeof block.emoji === "string" ? block.emoji : "💡"}
                </span>
                <div className="space-y-1.5 min-w-0 flex-1">
                    {typeof block.title === "string" && (
                        <h3 className="text-lg font-extrabold text-[var(--mm-ink)]">
                            {block.title}
                        </h3>
                    )}
                    <p className="text-[var(--mm-body-text)] leading-8 whitespace-pre-wrap">
                        {String(block.content ?? "")}
                    </p>
                </div>
            </div>
        );
    }

    if (block.type === "code") {
        return (
            <div className="space-y-2">
                {typeof block.title === "string" && (
                    <h3 className="text-base font-extrabold text-[var(--mm-ink)]">
                        💻 {block.title}
                    </h3>
                )}
                <pre
                    dir="ltr"
                    className="bg-[var(--mm-code)] text-[#dde2ea] p-4 rounded-2xl overflow-x-auto text-sm leading-relaxed font-mono"
                >
                    <code>{String(block.code ?? "")}</code>
                </pre>
                {typeof block.output === "string" && (
                    <div
                        dir="ltr"
                        className="bg-[#f3efe6] border border-[var(--mm-line)] text-[var(--mm-ink)] px-4 py-2.5 rounded-xl text-sm font-mono whitespace-pre-wrap"
                    >
                        <span className="text-[var(--mm-teal-deep)] font-bold">
                            Output:{" "}
                        </span>
                        {block.output}
                    </div>
                )}
            </div>
        );
    }

    if (block.type === "note") {
        const variant =
            typeof block.variant === "string" ? block.variant : "info";
        const style = NOTE_STYLES[variant] ?? NOTE_STYLES.info;
        return (
            <div className={`${style.box} p-4 rounded-2xl font-semibold`}>
                {style.icon} {String(block.content ?? "")}
            </div>
        );
    }

    if (block.type === "interactive") {
        return (
            <div className="mm-card-soft p-4 flex items-center gap-3">
                <span className="text-2xl">🧪</span>
                <div>
                    <p className="font-extrabold text-[var(--mm-ink)]">
                        نشاط تفاعلي: {String(block.component ?? "")}
                    </p>
                    <p className="text-xs text-[var(--mm-muted)]">
                        جرّب وشوف النتيجة خطوة بخطوة!
                    </p>
                </div>
            </div>
        );
    }

    return null;
}

/**
 * Kid-friendly slide deck viewer matching the Megaminds Academy & Logharitm deck style.
 * Supports slide-by-slide navigation (plus keyboard arrows) or viewing all sections at once.
 */
export default function LessonDeck({
    content,
    youtubeUrl,
    examsSlot,
}: {
    content: LessonContent;
    youtubeUrl?: string | null;
    examsSlot: React.ReactNode;
}) {
    const hasExams = Boolean(examsSlot);
    const totalSlides = 1 + content.sections.length + (hasExams ? 1 : 0);

    const [slide, setSlide] = useState(0);
    const [viewAll, setViewAll] = useState(false);

    useEffect(() => {
        if (viewAll) return;

        function onKeyDown(e: KeyboardEvent) {
            const tag = (e.target as HTMLElement | null)?.tagName;
            if (tag === "INPUT" || tag === "TEXTAREA") return;
            if (e.key === "ArrowRight") {
                setSlide((s) => Math.min(totalSlides - 1, s + 1));
            } else if (e.key === "ArrowLeft") {
                setSlide((s) => Math.max(0, s - 1));
            }
        }

        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [totalSlides, viewAll]);

    const introSlide = (
        <section className="mm-card p-6 sm:p-10 text-center space-y-5 mm-rise">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
                src="/logo.jpg"
                alt="لوغاريتم"
                className="w-28 h-28 rounded-3xl mx-auto shadow-lg mm-float"
            />

            <span className="mm-eyebrow">🚀 رحلة جديدة في الكود</span>

            <h1 className="text-3xl sm:text-4xl font-extrabold text-[var(--mm-ink)]">
                {content.title}
            </h1>

            {content.description && (
                <p className="text-[var(--mm-body-text)] max-w-xl mx-auto leading-relaxed">
                    {content.description}
                </p>
            )}

            {content.estimatedMinutes && (
                <p className="text-sm font-bold text-[var(--mm-teal-deep)]">
                    ⏱️ الوقت المتوقع: {content.estimatedMinutes} دقيقة بس!
                </p>
            )}

            {youtubeUrl && (
                <div>
                    <a
                        href={youtubeUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mm-btn-secondary text-sm"
                    >
                        🎬 شاهد فيديو الشرح
                    </a>
                </div>
            )}

            {content.topics && content.topics.length > 0 && (
                <div className="max-w-lg mx-auto text-right space-y-2 pt-2">
                    <p className="font-extrabold text-[var(--mm-ink)] text-sm">
                        هنتعلم النهاردة الحاجات الجامدة دي:
                    </p>
                    <ul className="space-y-2">
                        {content.topics.map((topic, index) => (
                            <li
                                key={index}
                                className="flex items-center gap-3 bg-[#fffcf9] border border-[var(--mm-line)] rounded-2xl px-4 py-2.5"
                            >
                                <span className="w-7 h-7 rounded-full bg-[var(--mm-orange)] text-white text-sm font-black grid place-items-center shrink-0">
                                    {index + 1}
                                </span>
                                <span className="font-semibold text-[var(--mm-ink)]">
                                    {topic}
                                </span>
                            </li>
                        ))}
                    </ul>
                </div>
            )}
        </section>
    );

    const renderSectionSlide = (section: LessonSection, idx: number) => (
        <section key={idx} className="mm-card p-6 sm:p-8 space-y-5 mm-rise">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[var(--mm-ink)]">
                    {section.emoji || "📘"} {section.title}
                </h2>
                <span className="mm-tint-sky text-xs font-extrabold px-3 py-1 rounded-full">
                    الخطوة {idx + 1} من {content.sections.length}
                </span>
            </div>

            <div className="space-y-4">
                {section.blocks.map((block, bIdx) => (
                    <BlockView key={bIdx} block={block} />
                ))}
            </div>
        </section>
    );

    const challengeSlide = hasExams ? (
        <div className="space-y-4 mm-rise">
            <div className="mm-card-soft p-6 text-center space-y-2">
                <div className="text-4xl">🎮🏆</div>
                <h2 className="text-2xl font-extrabold text-[var(--mm-ink)]">
                    جاهز تختبر ذكاءك يا بطل؟
                </h2>
                <p className="text-sm text-[var(--mm-body-text)]">
                    خلصت الدرس! دلوقتي وقت اللعب وجمع النقط! ⚡
                </p>
            </div>
            {examsSlot}
        </div>
    ) : null;

    const progress = Math.round(((slide + 1) / totalSlides) * 100);

    return (
        <div className="space-y-6 pb-20">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-bold text-[var(--mm-muted)]">
                    {viewAll
                        ? "عرض كل الدرس في صفحة واحدة"
                        : `شريحة ${slide + 1} من ${totalSlides}`}
                </span>

                <button
                    type="button"
                    onClick={() => setViewAll((v) => !v)}
                    className="mm-btn-ghost text-xs py-2 px-4"
                >
                    {viewAll
                        ? "🎞️ ارجع لوضع الشرائح"
                        : "📜 اعرض الدرس كله مرة واحدة"}
                </button>
            </div>

            {viewAll ? (
                <div className="space-y-6">
                    {introSlide}
                    {content.sections.map((section, idx) =>
                        renderSectionSlide(section, idx)
                    )}
                    {challengeSlide}
                </div>
            ) : (
                <>
                    {slide === 0 && introSlide}
                    {slide > 0 &&
                        slide <= content.sections.length &&
                        renderSectionSlide(
                            content.sections[slide - 1],
                            slide - 1
                        )}
                    {hasExams && slide === totalSlides - 1 && challengeSlide}

                    <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur border-t border-[var(--mm-line)] px-4 py-3 z-20">
                        <div className="max-w-4xl mx-auto space-y-2">
                            <div className="h-1.5 bg-[var(--mm-line)] rounded-full overflow-hidden">
                                <div
                                    className="h-full bg-[var(--mm-teal)] transition-all duration-300"
                                    style={{ width: `${progress}%` }}
                                />
                            </div>

                            <div className="flex items-center justify-between gap-3">
                                <button
                                    type="button"
                                    disabled={slide >= totalSlides - 1}
                                    onClick={() =>
                                        setSlide((s) =>
                                            Math.min(totalSlides - 1, s + 1)
                                        )
                                    }
                                    className="mm-btn-primary text-sm py-2 px-6 disabled:opacity-40"
                                >
                                    التالي ←
                                </button>

                                <span className="text-sm font-extrabold text-[var(--mm-muted)]">
                                    {slide + 1} / {totalSlides}
                                </span>

                                <button
                                    type="button"
                                    disabled={slide === 0}
                                    onClick={() =>
                                        setSlide((s) => Math.max(0, s - 1))
                                    }
                                    className="mm-btn-ghost text-sm py-2 px-6 disabled:opacity-40"
                                >
                                    → السابق
                                </button>
                            </div>
                        </div>
                    </div>
                </>
            )}
        </div>
    );
}
