export function transformBadge(value: unknown): number | boolean | undefined {
    if (value === undefined || value === null || value === '') return undefined;
    if (typeof value === 'boolean') return value;
    if (typeof value === 'number') return value;
    if (value === 'true') return true;
    if (value === 'false') return false;
    const parsed = Number(value);
    return Number.isNaN(parsed) ? undefined : parsed;
}

export function transformBackTop(value: unknown): boolean | number {
    if (typeof value === 'number') return value;
    if (typeof value === 'boolean') return value;
    if (value === '') return true;
    if (typeof value === 'string') {
        if (value === 'true') return true;
        if (value === 'false') return false;
        const parsed = Number(value);
        if (!Number.isNaN(parsed) && parsed >= 0) return parsed;
    }
    return false;
}
