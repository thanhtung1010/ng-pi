import { PI_COL_SIZE } from './grid.types';

export interface IResolvedColTrack {
    readonly span: number;
    readonly offset: number;
}

export function clampSpan(value: number): number {
    if (Number.isNaN(value)) return 24;
    return Math.min(24, Math.max(1, Math.round(value)));
}

export function clampOffset(value: number, span: number): number {
    if (Number.isNaN(value)) return 0;
    return Math.min(24 - span, Math.max(0, Math.round(value)));
}

export function applyColSize(
    current: IResolvedColTrack,
    size: PI_COL_SIZE | undefined
): IResolvedColTrack {
    if (size === undefined) {
        return current;
    }
    if (typeof size === 'number') {
        const nextSpan = clampSpan(size);
        return {
            span: nextSpan,
            offset: clampOffset(current.offset, nextSpan),
        };
    }
    const nextSpan = size.span !== undefined ? clampSpan(size.span) : current.span;
    const rawOffset = size.offset !== undefined ? size.offset : current.offset;
    return {
        span: nextSpan,
        offset: clampOffset(rawOffset, nextSpan),
    };
}
