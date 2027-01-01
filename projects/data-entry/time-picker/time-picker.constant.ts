import { rangeStrings } from './time-picker.util';

export const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
    sm: 'h-8 text-xs',
    md: 'h-9 text-[13px]',
    lg: 'h-10 text-sm',
};

export const ALLOWED_NAV_KEYS = new Set([
    'Backspace',
    'Delete',
    'Tab',
    'ArrowLeft',
    'ArrowRight',
    'Home',
    'End',
]);

export const MINUTES_60 = rangeStrings(60);
export const HOURS_24 = rangeStrings(24);
export const HOURS_12 = rangeStrings(12, 1);

export const LEGACY_TIME_REGEX = /^(\d{1,2}):(\d{1,2})(?::(\d{1,2}))?(?:\s*(AM|PM))?$/i;
export const MERIDIEM_REGEX = /[aApP][mM]?/;
export const MERIDIEM_KEY_REGEX = /^[aApPmM ]$/;
export const ISO_INPUT_KEY_REGEX = /^[\d:TtZz+\-. ]$/;
