import { PI_DATE_PICKER_SIZE } from './date-picker.types';

export const SIZE_CLASSES: Record<PI_DATE_PICKER_SIZE, string> = {
    sm: 'h-8 text-xs',
    md: 'h-9 text-[13px]',
    lg: 'h-10 text-sm',
};

export const WEEKDAYS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'] as const;

export const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
] as const;

export const SHORT_MONTHS = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
] as const;
