export function normalizeOrigin(url: string): string {
    return url.replace(/\/+$/, '');
}

export function normalizePath(url: string): string {
    const withoutQuery = url.split('?')[0]?.split('#')[0] ?? '/';
    const stripped = withoutQuery.replace(/\/+$/, '');
    if (!stripped) {
        return '/';
    }
    return stripped.startsWith('/') ? stripped : `/${stripped}`;
}
