/** Stand-in for /auth.ts. Tests choose who is "logged in". */
type FakeSession = { user?: { id?: string; name?: string | null; email?: string | null; role: string } } | null;

let current: FakeSession = null;

export function setSession(user: { id: string; name: string; role: string } | null) {
    current = user ? { user } : null;
}

export async function auth(): Promise<FakeSession> {
    return current;
}

export async function signOut(_opts?: unknown): Promise<void> {}
