export function formatDimension(value: string | number | null): string | null {
    if (value === null || value === '') return null;
    return typeof value === 'number' ? `${value}px` : value;
}

export function sanitizeImageUrl(raw: string): string {
    const cleaned = raw.replace(/[\u0000-\u001f\u007f]+/g, '').trim();
    if (!cleaned) return '';
    const lower = cleaned.toLowerCase();
    if (
        lower.startsWith('javascript:') ||
        lower.startsWith('vbscript:') ||
        lower.startsWith('data:text/html')
    ) {
        return '';
    }
    return cleaned;
}
