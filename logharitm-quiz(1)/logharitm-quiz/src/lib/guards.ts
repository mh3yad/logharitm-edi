import { redirect } from "next/navigation";
// auth.ts lives in the project root (see project summary). Adjust this one
// import if yours is elsewhere.
import { auth } from "../../auth";

type Role = "ADMIN" | "STUDENT";

/** Server-side role guard. Returns the signed-in user or redirects to /login. */
export async function requireRole(role: Role) {
  const session = await auth();
  const u = session?.user as
    | { id?: string; role?: string; name?: string | null }
    | undefined;
  if (!u?.id || u.role !== role) redirect("/login");
  return { id: u.id, role, name: u.name ?? "" };
}
