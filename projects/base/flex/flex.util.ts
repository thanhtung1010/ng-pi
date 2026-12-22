import { PI_FLEX_GAP, PI_FLEX_WRAP } from './flex.types';

export function transformGap(value: unknown): PI_FLEX_GAP {
    if (value === 'sm' || value === 'md' || value === 'lg') return value;
    if (typeof value === 'number' && !Number.isNaN(value)) return value;
    if (typeof value === 'string' && value.trim().length > 0) {
        const parsed = Number(value);
        if (!Number.isNaN(parsed)) return parsed;
    }
    return 'md';
}

export function transformWrap(value: unknown): PI_FLEX_WRAP {
    if (typeof value === 'boolean') return value;
    if (value === '') return true;
    if (value === 'true') return true;
    if (value === 'false') return false;
    if (value === 'nowrap' || value === 'wrap' || value === 'wrap-reverse') return value;
    return false;
}
