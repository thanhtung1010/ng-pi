import { escapeXml } from '@ng-pi/base/utils';
import { DEFAULT_FONT_SIZE } from './watermark.constant';

export function isSafeWatermarkImageUrl(raw: string): boolean {
    const trimmed = raw.replace(/[\u0000-\u001f\u007f]+/g, '').trim();
    if (!trimmed) return false;
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
    if (trimmed.startsWith('./') || trimmed.startsWith('../')) return true;
    if (/^data:image\/(png|jpeg|jpg|gif|webp|avif|svg\+xml);/i.test(trimmed)) return true;
    try {
        const parsed = new URL(trimmed);
        return (
            parsed.protocol === 'https:' ||
            parsed.protocol === 'http:' ||
            parsed.protocol === 'blob:'
        );
    } catch {
        return false;
    }
}

export function toFiniteNumber(value: number, fallback: number): number {
    return Number.isFinite(value) ? value : fallback;
}

export function buildTextSvgDataUri(options: {
    readonly lines: readonly string[];
    readonly width: number;
    readonly height: number;
    readonly gapX: number;
    readonly gapY: number;
    readonly rotate: number;
    readonly color: string;
    readonly opacity: number;
    readonly fontSize: number;
    readonly fontWeight: string | number;
    readonly fontFamily: string;
}): { readonly uri: string; readonly tileWidth: number; readonly tileHeight: number } {
    const safeWidth = toFiniteNumber(options.width, 120);
    const safeHeight = toFiniteNumber(options.height, 64);
    const safeGapX = toFiniteNumber(options.gapX, 100);
    const safeGapY = toFiniteNumber(options.gapY, 100);
    const safeRotate = toFiniteNumber(options.rotate, -22);
    const safeFontSize = Math.max(8, toFiniteNumber(options.fontSize, DEFAULT_FONT_SIZE));
    const safeOpacity = Math.max(0.02, Math.min(1, toFiniteNumber(options.opacity, 0.18)));
    const safeFontWeight = escapeXml(String(options.fontWeight));
    const cellW = Math.max(40, safeWidth) + Math.max(0, safeGapX);
    const cellH = Math.max(24, safeHeight) + Math.max(0, safeGapY);
    const tileWidth = cellW * 2;
    const tileHeight = cellH * 2;
    const lineHeight = Math.round(safeFontSize * 1.45);
    const totalTextHeight = options.lines.length * lineHeight;

    const renderGroup = (cx: number, cy: number): string => {
        const startY = cy - totalTextHeight / 2 + safeFontSize;
        const tspans = options.lines
            .map((line, idx) => {
                const y = startY + idx * lineHeight;
                return `<text x="${cx}" y="${y}" text-anchor="middle" fill="${escapeXml(options.color)}" fill-opacity="${safeOpacity}" font-size="${safeFontSize}" font-weight="${safeFontWeight}" font-family="${escapeXml(options.fontFamily)}">${escapeXml(line)}</text>`;
            })
            .join('');
        return `<g transform="rotate(${safeRotate} ${cx} ${cy})">${tspans}</g>`;
    };

    // Staggered dual-row placement matching enterprise watermark aesthetics
    const g1 = renderGroup(cellW / 2, cellH / 2);
    const g2 = renderGroup(cellW * 1.5, cellH * 1.5);

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${tileWidth}" height="${tileHeight}" viewBox="0 0 ${tileWidth} ${tileHeight}">${g1}${g2}</svg>`;
    return {
        uri: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
        tileWidth,
        tileHeight,
    };
}
