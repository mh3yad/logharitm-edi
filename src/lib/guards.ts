import { redirect } from "next/navigation";
import { auth } from "@/../auth";

/** Admin-only pages and actions. Same rule the rest of the project uses. */
export async function requireAdmin() {
    const session = await auth();
    const user = session?.user;

    if (!user?.id || user.role !== "ADMIN") {
        redirect("/login");
    }

    return { id: user.id, name: user.name ?? "" };
}

/** Student-only pages and actions. */
export async function requireStudent() {
    const session = await auth();
    const user = session?.user;

    if (!user?.id) {
        redirect("/login");
    }

    if (user.role !== "STUDENT") {
        redirect("/dashboard");
    }

    return { id: user.id, name: user.name ?? "" };
}

/** Parent-only pages and actions. */
export async function requireParent() {
    const session = await auth();
    const user = session?.user;

    if (!user?.id) {
        redirect("/login");
    }

    if (user.role !== "PARENT") {
        redirect(user.role === "ADMIN" ? "/dashboard" : "/student");
    }

    return { id: user.id, name: user.name ?? "" };
}
