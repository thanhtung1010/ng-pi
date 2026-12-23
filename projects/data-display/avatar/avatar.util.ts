const SAFE_DATA_IMAGE_PATTERN = /^data:image\/(png|jpeg|jpg|gif|webp|avif);base64,[a-z0-9+/=]+$/i;

export function isSafeAvatarSrc(raw: string | undefined): boolean {
    if (!raw) return false;
    const cleaned = raw.replace(/[\u0000-\u001f\u007f]+/g, '').trim();
    if (!cleaned) return false;
    if (cleaned.startsWith('//')) return false;
    if (cleaned.startsWith('/') || cleaned.startsWith('./') || cleaned.startsWith('../')) {
        return true;
    }
    if (SAFE_DATA_IMAGE_PATTERN.test(cleaned)) {
        return true;
    }
    try {
        const parsed = new URL(cleaned);
        return (
            parsed.protocol === 'https:' ||
            parsed.protocol === 'http:' ||
            parsed.protocol === 'blob:'
        );
    } catch {
        // Allow plain relative asset paths without a scheme (e.g. "assets/avatar.png")
        return !/^[a-z][a-z0-9+.-]*:/i.test(cleaned);
    }
}
