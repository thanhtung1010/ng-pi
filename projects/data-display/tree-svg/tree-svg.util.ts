import { CORNER_RADIUS, MAX_ZOOM, MIN_ZOOM } from './tree-svg.constant';
import { PI_TREE_SVG_ORIENTATION } from './tree-svg.types';

export function clampZoom(val: number): number {
    return Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(val * 100) / 100));
}

export function computeInitials(label: string): string {
    const parts = label.trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return '?';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function buildRoundedElbowPath(
    px: number,
    py: number,
    cx: number,
    cy: number,
    orientation: PI_TREE_SVG_ORIENTATION
): string {
    if (orientation === 'vertical') {
        if (Math.abs(px - cx) < 0.5) {
            return `M ${px} ${py} L ${cx} ${cy}`;
        }
        const midY = (py + cy) / 2;
        const dx = cx - px;
        const dirX = dx > 0 ? 1 : -1;
        const r = Math.max(
            0,
            Math.min(CORNER_RADIUS, Math.abs(dx) / 2, Math.abs(midY - py), Math.abs(cy - midY))
        );
        return `M ${px} ${py} L ${px} ${midY - r} Q ${px} ${midY} ${px + dirX * r} ${midY} L ${cx - dirX * r} ${midY} Q ${cx} ${midY} ${cx} ${midY + r} L ${cx} ${cy}`;
    }

    if (Math.abs(py - cy) < 0.5) {
        return `M ${px} ${py} L ${cx} ${cy}`;
    }
    const midX = (px + cx) / 2;
    const dy = cy - py;
    const dirY = dy > 0 ? 1 : -1;
    const r = Math.max(
        0,
        Math.min(CORNER_RADIUS, Math.abs(dy) / 2, Math.abs(midX - px), Math.abs(cx - midX))
    );
    return `M ${px} ${py} L ${midX - r} ${py} Q ${midX} ${py} ${midX} ${py + dirY * r} L ${midX} ${cy - dirY * r} Q ${midX} ${cy} ${midX + r} ${cy} L ${cx} ${cy}`;
}
