/** Stand-in for next/navigation: redirect() and notFound() throw, like the real ones. */
export function redirect(url: string): never {
    throw new Error(`NEXT_REDIRECT:${url}`);
}

export function notFound(): never {
    throw new Error("NEXT_NOT_FOUND");
}
