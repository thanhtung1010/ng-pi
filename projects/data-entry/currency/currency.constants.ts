import { InjectionToken } from '@angular/core';
import type {
    IPiCurrencyPreset,
    IPiLocaleSeparators,
    IPiResolvedCurrencyConfig,
    PiCurrencyConfig,
    PiCurrencyDisplay,
    PiCurrencyFormatOn,
    PiCurrencyNotation,
    PiCurrencyPresetCode,
} from './currency.types';

export const PI_CURRENCY_CODE = {
    VND: 'VND',
    USD: 'USD',
    EUR: 'EUR',
    JPY: 'JPY',
    KRW: 'KRW',
} as const;

export const PI_CURRENCY_CODES: ReadonlySet<PiCurrencyPresetCode> = new Set(
    Object.values(PI_CURRENCY_CODE)
);

export const PI_CURRENCY_FORMAT_ON = {
    INPUT: 'input',
    BLUR: 'blur',
} as const;

export const PI_CURRENCY_FORMAT_ON_MODES: ReadonlySet<PiCurrencyFormatOn> = new Set(
    Object.values(PI_CURRENCY_FORMAT_ON)
);

export const PI_CURRENCY_DISPLAY = {
    SYMBOL: 'symbol',
    NARROW_SYMBOL: 'narrowSymbol',
    CODE: 'code',
    NAME: 'name',
    NONE: 'none',
} as const;

export const PI_CURRENCY_DISPLAY_MODES: ReadonlySet<PiCurrencyDisplay> = new Set(
    Object.values(PI_CURRENCY_DISPLAY)
);

export const PI_CURRENCY_NOTATION = {
    STANDARD: 'standard',
    COMPACT: 'compact',
} as const;

export const PI_CURRENCY_NOTATIONS: ReadonlySet<PiCurrencyNotation> = new Set(
    Object.values(PI_CURRENCY_NOTATION)
);

export const PI_CURRENCY_PRESETS: Readonly<Record<PiCurrencyPresetCode, IPiCurrencyPreset>> = {
    VND: {
        code: PI_CURRENCY_CODE.VND,
        locale: 'vi-VN',
        symbol: '₫',
        precision: 0,
    },
    USD: {
        code: PI_CURRENCY_CODE.USD,
        locale: 'en-US',
        symbol: '$',
        precision: 2,
    },
    EUR: {
        code: PI_CURRENCY_CODE.EUR,
        locale: 'de-DE',
        symbol: '€',
        precision: 2,
    },
    JPY: {
        code: PI_CURRENCY_CODE.JPY,
        locale: 'ja-JP',
        symbol: '¥',
        precision: 0,
    },
    KRW: {
        code: PI_CURRENCY_CODE.KRW,
        locale: 'ko-KR',
        symbol: '₩',
        precision: 0,
    },
};

export const PI_CURRENCY_DEFAULT_PRECISION: Readonly<Record<string, number>> = {
    VND: 0,
    JPY: 0,
    KRW: 0,
    USD: 2,
    EUR: 2,
};

export const PI_CURRENCY_LOCALE_SEPARATORS: Readonly<Record<string, IPiLocaleSeparators>> = {
    'vi-VN': { group: '.', decimal: ',' },
    'en-US': { group: ',', decimal: '.' },
    'en-GB': { group: ',', decimal: '.' },
    'de-DE': { group: '.', decimal: ',' },
    'fr-FR': { group: '\u202f', decimal: ',' },
    'ja-JP': { group: ',', decimal: '.' },
    'ko-KR': { group: ',', decimal: '.' },
};

export const PI_CURRENCY_DEFAULT_LOCALE = 'vi-VN';
export const PI_CURRENCY_DEFAULT_CODE: PiCurrencyPresetCode = PI_CURRENCY_CODE.VND;
export const PI_CURRENCY_FALLBACK_PRECISION = 2;
export const PI_CURRENCY_COMPACT_MAX_FRACTION_DIGITS = 1;
export const PI_CURRENCY_MAX_INPUT_LENGTH = 64;
export const PI_CURRENCY_MAX_INTEGER_DIGITS = 15;
export const PI_CURRENCY_FORMATTER_CACHE_LIMIT = 64;

export const PI_CURRENCY_DEFAULT_SEPARATORS: IPiLocaleSeparators = {
    group: ',',
    decimal: '.',
};

export const PI_CURRENCY_DEFAULT_CONFIG: IPiResolvedCurrencyConfig = {
    currency: PI_CURRENCY_DEFAULT_CODE,
    locale: PI_CURRENCY_DEFAULT_LOCALE,
    precision: PI_CURRENCY_DEFAULT_PRECISION[PI_CURRENCY_DEFAULT_CODE],
    allowNegative: true,
    showSymbol: true,
    currencyDisplay: PI_CURRENCY_DISPLAY.SYMBOL,
    notation: PI_CURRENCY_NOTATION.STANDARD,
    emptyFallback: '',
};

export const PI_CURRENCY_WHITESPACE_REGEX = /[\s\u00a0\u202f]+/g;
export const PI_CURRENCY_UNICODE_MINUS_REGEX = /[\u2212\u2013\u2014]/g;
export const PI_CURRENCY_NON_NUMERIC_REGEX = /[^0-9.-]/g;

export const PI_CURRENCY_CONFIG = new InjectionToken<PiCurrencyConfig>('PI_CURRENCY_CONFIG');
