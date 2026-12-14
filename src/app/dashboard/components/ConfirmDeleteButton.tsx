"use client";

type ConfirmDeleteButtonProps = {
    label?: string;
    confirmMessage: string;
    formAction?: (formData: FormData) => void | Promise<void>;
    className?: string;
};

/** Submit button that asks for browser confirmation before running a delete action. */
export default function ConfirmDeleteButton({
    label = "Delete",
    confirmMessage,
    formAction,
    className = "mm-btn-danger text-sm py-2 px-4",
}: ConfirmDeleteButtonProps) {
    return (
        <button
            type="submit"
            formAction={formAction}
            onClick={(e) => {
                if (!window.confirm(confirmMessage)) {
                    e.preventDefault();
                }
            }}
            className={className}
        >
            {label}
        </button>
    );
}
