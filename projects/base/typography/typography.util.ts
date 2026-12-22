export function transformEllipsis(value: unknown): boolean | number {
    if (typeof value === 'number') return value;
    if (typeof value === 'boolean') return value;
    if (value === '') return true;
    if (typeof value === 'string') {
        if (value === 'true') return true;
        if (value === 'false') return false;
        const num = Number(value);
        if (!Number.isNaN(num) && num > 0) return num;
    }
    return false;
}

export function transformCopyable(value: unknown): boolean | string {
    if (typeof value === 'boolean') return value;
    if (value === '') return true;
    if (typeof value === 'string') {
        if (value === 'false') return false;
        if (value === 'true') return true;
        return value;
    }
    return false;
}
