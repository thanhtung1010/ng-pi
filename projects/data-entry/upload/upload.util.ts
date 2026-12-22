export function formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    const kb = bytes / 1024;
    if (kb < 1024) return `${Math.max(1, Math.round(kb))} KB`;
    return `${(kb / 1024).toFixed(1)} MB`;
}

export function isImageFile(file: File): boolean {
    return (
        file.type.startsWith('image/') ||
        /\.(png|jpe?g|gif|webp|svg|avif|bmp)$/i.test(file.name)
    );
}

export function matchesAccept(file: File, acceptStr: string): boolean {
    const tokens = acceptStr
        .split(',')
        .map((t) => t.trim().toLowerCase())
        .filter(Boolean);
    if (tokens.length === 0) return true;

    const fileName = file.name.toLowerCase();
    const mime = file.type.toLowerCase();

    return tokens.some((token) => {
        if (token.startsWith('.')) {
            return fileName.endsWith(token);
        }
        if (token.endsWith('/*')) {
            const prefix = token.slice(0, -1);
            return mime.startsWith(prefix);
        }
        return mime === token;
    });
}
