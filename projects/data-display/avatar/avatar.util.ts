export function isSafeAvatarSrc(raw: string | undefined): boolean {
    if (!raw) return false;
    const cleaned = raw.replace(/[\u0000-\u001f\u007f]+/g, '').trim().toLowerCase();
    if (!cleaned) return false;
    return !(
        cleaned.startsWith('javascript:') ||
        cleaned.startsWith('vbscript:') ||
        cleaned.startsWith('data:text/html')
    );
}
