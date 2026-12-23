const SAFE_DATA_IMAGE_PATTERN = /^data:image\/(png|jpeg|jpg|gif|webp|avif);base64,[a-z0-9+/=]+$/i;

export function formatDimension(value: string | number | null): string | null {
    if (value === null || value === '') return null;
    return typeof value === 'number' ? `${value}px` : value;
}

export function sanitizeImageUrl(raw: string): string {
    const cleaned = raw.replace(/[\u0000-\u001f\u007f]+/g, '').trim();
    if (!cleaned || cleaned.startsWith('//')) return '';
    if (cleaned.startsWith('/') || cleaned.startsWith('./') || cleaned.startsWith('../')) {
        return cleaned;
    }
    if (SAFE_DATA_IMAGE_PATTERN.test(cleaned)) {
        return cleaned;
    }
    try {
        const parsed = new URL(cleaned);
        if (
            parsed.protocol === 'https:' ||
            parsed.protocol === 'http:' ||
            parsed.protocol === 'blob:'
        ) {
            return cleaned;
        }
        return '';
    } catch {
        // Allow plain relative asset paths without a scheme (e.g. "assets/photo.png")
        return /^[a-z][a-z0-9+.-]*:/i.test(cleaned) ? '' : cleaned;
    }
}
