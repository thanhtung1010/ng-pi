export function isImageUrl(src: string): boolean {
    const cleaned = src.replace(/[\u0000-\u001f\u007f]+/g, '').trim();
    if (!cleaned || cleaned.startsWith('//')) return false;
    const lower = cleaned.toLowerCase();
    if (lower.startsWith('javascript:') || lower.startsWith('vbscript:')) {
        return false;
    }
    if (lower.startsWith('data:')) {
        return /^data:image\/(png|jpeg|jpg|gif|webp|avif|svg\+xml);/i.test(cleaned);
    }
    if (
        lower.startsWith('http://') ||
        lower.startsWith('https://') ||
        lower.startsWith('blob:') ||
        cleaned.startsWith('/') ||
        cleaned.startsWith('./') ||
        cleaned.startsWith('../')
    ) {
        return true;
    }
    if (/^[a-z][a-z0-9+.-]*:/i.test(cleaned)) {
        return false;
    }
    return /\.(svg|png|jpe?g|webp|gif|avif)(\?.*)?$/i.test(cleaned);
}
