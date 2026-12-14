"use client";

import { useState } from "react";

type JsonBlueprintProps = {
    title?: string;
    notes: React.ReactNode;
    sample: string;
};

/** Collapsible JSON schema reference and copyable example for admin forms. */
export default function JsonBlueprint({
    title = "JSON Blueprint & Example",
    notes,
    sample,
}: JsonBlueprintProps) {
    const [copied, setCopied] = useState(false);

    async function handleCopy() {
        await navigator.clipboard.writeText(sample);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }

    return (
        <details
            open
            className="mt-4 border border-[var(--mm-line)] rounded-2xl p-4 text-sm bg-[var(--mm-soft)]"
        >
            <summary className="cursor-pointer font-extrabold text-[var(--mm-ink)] select-none">
                {title}
            </summary>

            <div className="mt-3 space-y-3">
                <div className="text-[var(--mm-body-text)]">{notes}</div>

                <div className="relative">
                    <button
                        type="button"
                        onClick={handleCopy}
                        className="mm-btn-ghost absolute top-2 right-2 text-xs py-1.5 px-3"
                    >
                        {copied ? "Copied!" : "Copy JSON"}
                    </button>

                    <pre
                        dir="ltr"
                        className="bg-white border border-[var(--mm-line)] rounded-xl p-4 pr-24 text-xs overflow-x-auto"
                    >
                        {sample}
                    </pre>
                </div>
            </div>
        </details>
    );
}
