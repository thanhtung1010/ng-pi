export function isImageUrl(src: string): boolean {
    const cleaned = src.replace(/[\u0000-\u001f\u007f]+/g, '').trim();
    if (!cleaned) return false;
    const lower = cleaned.toLowerCase();
    if (lower.startsWith('javascript:') || lower.startsWith('vbscript:')) {
        return false;
    }
    if (lower.startsWith('data:')) {
        return /^data:image\/(png|jpeg|jpg|gif|webp|avif|svg\+xml);/i.test(cleaned);
    }
    return (
        lower.startsWith('http://') ||
        lower.startsWith('https://') ||
        lower.startsWith('blob:') ||
        (cleaned.startsWith('/') && !cleaned.startsWith('//')) ||
        cleaned.startsWith('./') ||
        cleaned.startsWith('../') ||
        /\.(svg|png|jpe?g|webp|gif|avif)(\?.*)?$/i.test(cleaned)
    );
}
