import {
    PI_CURRENCY_CODES,
    PI_CURRENCY_COMPACT_MAX_FRACTION_DIGITS,
    PI_CURRENCY_DEFAULT_CONFIG,
    PI_CURRENCY_DEFAULT_LOCALE,
    PI_CURRENCY_DEFAULT_PRECISION,
    PI_CURRENCY_DEFAULT_SEPARATORS,
    PI_CURRENCY_DISPLAY,
    PI_CURRENCY_FALLBACK_PRECISION,
    PI_CURRENCY_FORMATTER_CACHE_LIMIT,
    PI_CURRENCY_FORMAT_ON_MODES,
    PI_CURRENCY_LOCALE_SEPARATORS,
    PI_CURRENCY_MAX_INPUT_LENGTH,
    PI_CURRENCY_MAX_INTEGER_DIGITS,
    PI_CURRENCY_NON_NUMERIC_REGEX,
    PI_CURRENCY_NOTATION,
    PI_CURRENCY_PRESETS,
    PI_CURRENCY_UNICODE_MINUS_REGEX,
    PI_CURRENCY_WHITESPACE_REGEX,
} from './currency.constants';
import type {
    IPiCurrencyAffixes,
    IPiLocaleSeparators,
    IPiResolvedCurrencyConfig,
    PiCurrencyConfig,
    PiCurrencyFormatOn,
    PiCurrencyPresetCode,
} from './currency.types';

const numberFormatCache = new Map<string, Intl.NumberFormat>();
const localeSeparatorsCache = new Map<string, IPiLocaleSeparators>();
const currencyAffixesCache = new Map<string, IPiCurrencyAffixes>();

function setBoundedCache<V>(cache: Map<string, V>, key: string, value: V): void {
    if (cache.size >= PI_CURRENCY_FORMATTER_CACHE_LIMIT) {
        const oldestKey = cache.keys().next().value;
        if (oldestKey !== undefined) {
            cache.delete(oldestKey);
        }
    }
    cache.set(key, value);
}

function getCachedNumberFormat(
    locale: string,
    options: Intl.NumberFormatOptions
): Intl.NumberFormat {
    const cacheKey = [
        locale,
        options.style ?? '',
        options.currency ?? '',
        options.currencyDisplay ?? '',
        options.notation ?? '',
        options.minimumFractionDigits ?? '',
        options.maximumFractionDigits ?? '',
    ].join('|');

    const cached = numberFormatCache.get(cacheKey);
    if (cached) {
        return cached;
    }

    const formatter = new Intl.NumberFormat(locale, options);
    setBoundedCache(numberFormatCache, cacheKey, formatter);
    return formatter;
}

export function isPiCurrencyPreset(value: unknown): value is PiCurrencyPresetCode {
    return typeof value === 'string' && PI_CURRENCY_CODES.has(value as PiCurrencyPresetCode);
}

export function isPiCurrencyFormatOn(value: unknown): value is PiCurrencyFormatOn {
    return typeof value === 'string' && PI_CURRENCY_FORMAT_ON_MODES.has(value as PiCurrencyFormatOn);
}

export function getDefaultCurrencyPrecision(currency: string): number {
    const normalized = currency.toUpperCase();
    return Object.hasOwn(PI_CURRENCY_DEFAULT_PRECISION, normalized)
        ? PI_CURRENCY_DEFAULT_PRECISION[normalized]
        : PI_CURRENCY_FALLBACK_PRECISION;
}

export function resolveCurrencyConfig(
    config?: PiCurrencyConfig,
    defaults?: PiCurrencyConfig
): IPiResolvedCurrencyConfig {
    const rawCurrency =
        config?.currency ?? defaults?.currency ?? PI_CURRENCY_DEFAULT_CONFIG.currency;
    const currency = rawCurrency.toUpperCase();
    const preset = isPiCurrencyPreset(currency) ? PI_CURRENCY_PRESETS[currency] : undefined;

    const currencyChanged =
        config?.currency !== undefined &&
        defaults?.currency !== undefined &&
        currency !== defaults.currency.toUpperCase();

    const locale =
        config?.locale ??
        (currencyChanged ? preset?.locale : defaults?.locale) ??
        preset?.locale ??
        defaults?.locale ??
        PI_CURRENCY_DEFAULT_LOCALE;

    const rawPrecision =
        config?.precision ??
        (currencyChanged ? undefined : defaults?.precision) ??
        getDefaultCurrencyPrecision(currency);
    const precision = Number.isFinite(rawPrecision) ? Math.max(0, Math.min(20, Math.trunc(rawPrecision))) : PI_CURRENCY_FALLBACK_PRECISION;

    const showSymbol =
        config?.showSymbol ?? defaults?.showSymbol ?? PI_CURRENCY_DEFAULT_CONFIG.showSymbol;

    const currencyDisplay =
        config?.currencyDisplay ??
        defaults?.currencyDisplay ??
        PI_CURRENCY_DEFAULT_CONFIG.currencyDisplay;

    const notation =
        config?.compact === true
            ? PI_CURRENCY_NOTATION.COMPACT
            : config?.compact === false
              ? PI_CURRENCY_NOTATION.STANDARD
              : (config?.notation ??
                (defaults?.compact === true
                    ? PI_CURRENCY_NOTATION.COMPACT
                    : (defaults?.notation ?? PI_CURRENCY_DEFAULT_CONFIG.notation)));

    const allowNegative =
        config?.allowNegative ??
        defaults?.allowNegative ??
        PI_CURRENCY_DEFAULT_CONFIG.allowNegative;

    const emptyFallback =
        config?.emptyFallback ??
        defaults?.emptyFallback ??
        PI_CURRENCY_DEFAULT_CONFIG.emptyFallback;

    const min = config?.min ?? defaults?.min;
    const max = config?.max ?? defaults?.max;

    return {
        currency,
        locale,
        precision,
        allowNegative,
        showSymbol,
        currencyDisplay,
        notation,
        emptyFallback,
        min,
        max,
    };
}

export function getLocaleSeparators(locale: string): IPiLocaleSeparators {
    if (Object.hasOwn(PI_CURRENCY_LOCALE_SEPARATORS, locale)) {
        return PI_CURRENCY_LOCALE_SEPARATORS[locale];
    }

    const cached = localeSeparatorsCache.get(locale);
    if (cached) {
        return cached;
    }

    try {
        const parts = getCachedNumberFormat(locale, { style: 'decimal' }).formatToParts(12345.6);
        const group = parts.find((part) => part.type === 'group')?.value ?? '';
        const decimal =
            parts.find((part) => part.type === 'decimal')?.value ??
            PI_CURRENCY_DEFAULT_SEPARATORS.decimal;
        const resolved: IPiLocaleSeparators = { group, decimal };
        setBoundedCache(localeSeparatorsCache, locale, resolved);
        return resolved;
    } catch {
        return PI_CURRENCY_DEFAULT_SEPARATORS;
    }
}

export function getCurrencyAffixes(config: IPiResolvedCurrencyConfig): IPiCurrencyAffixes {
    if (!config.showSymbol || config.currencyDisplay === PI_CURRENCY_DISPLAY.NONE) {
        return { prefix: '', suffix: '' };
    }

    const cacheKey = `${config.locale}|${config.currency}|${config.currencyDisplay}`;
    const cached = currencyAffixesCache.get(cacheKey);
    if (cached) {
        return cached;
    }

    try {
        const parts = getCachedNumberFormat(config.locale, {
            style: 'currency',
            currency: config.currency,
            currencyDisplay: config.currencyDisplay,
            minimumFractionDigits: 0,
            maximumFractionDigits: 0,
        }).formatToParts(0);

        const integerIdx = parts.findIndex((part) => part.type === 'integer');
        if (integerIdx === -1) {
            return { prefix: '', suffix: '' };
        }

        const prefix = parts
            .slice(0, integerIdx)
            .filter((part) => part.type !== 'minusSign' && part.type !== 'plusSign')
            .map((part) => part.value)
            .join('');
        const suffix = parts
            .slice(integerIdx + 1)
            .filter((part) => part.type !== 'minusSign' && part.type !== 'plusSign')
            .map((part) => part.value)
            .join('');

        const resolved: IPiCurrencyAffixes = { prefix, suffix };
        setBoundedCache(currencyAffixesCache, cacheKey, resolved);
        return resolved;
    } catch {
        return { prefix: '', suffix: '' };
    }
}

export function clampCurrencyValue(value: number, min?: number, max?: number): number {
    let result = value;
    if (result > Number.MAX_SAFE_INTEGER) {
        result = Number.MAX_SAFE_INTEGER;
    } else if (result < -Number.MAX_SAFE_INTEGER) {
        result = -Number.MAX_SAFE_INTEGER;
    }
    if (min !== undefined && Number.isFinite(min) && result < min) {
        result = min;
    }
    if (max !== undefined && Number.isFinite(max) && result > max) {
        result = max;
    }
    return result;
}

export function insertGroupSeparators(intPart: string, groupSeparator: string): string {
    if (!groupSeparator || intPart.length <= 3) {
        return intPart;
    }

    let result = '';
    const remainder = intPart.length % 3;
    if (remainder > 0) {
        result = intPart.slice(0, remainder);
    }
    for (let i = remainder; i < intPart.length; i += 3) {
        if (result.length > 0) {
            result += groupSeparator;
        }
        result += intPart.slice(i, i + 3);
    }
    return result;
}

export function formatCurrencyValue(
    value: number | null | undefined,
    config?: PiCurrencyConfig
): string {
    const resolved = resolveCurrencyConfig(config);
    if (value === null || value === undefined || !Number.isFinite(value)) {
        return resolved.emptyFallback;
    }

    const normalizedValue = Object.is(value, -0) ? 0 : value;
    const isCompact = resolved.notation === PI_CURRENCY_NOTATION.COMPACT;
    const includeCurrency =
        resolved.showSymbol && resolved.currencyDisplay !== PI_CURRENCY_DISPLAY.NONE;

    const options: Intl.NumberFormatOptions = includeCurrency
        ? {
              style: 'currency',
              currency: resolved.currency,
              currencyDisplay: resolved.currencyDisplay,
          }
        : {
              style: 'decimal',
          };

    if (isCompact) {
        options.notation = PI_CURRENCY_NOTATION.COMPACT;
        options.maximumFractionDigits =
            config?.precision !== undefined
                ? resolved.precision
                : Math.max(resolved.precision, PI_CURRENCY_COMPACT_MAX_FRACTION_DIGITS);
    } else {
        options.minimumFractionDigits = resolved.precision;
        options.maximumFractionDigits = resolved.precision;
    }

    try {
        return getCachedNumberFormat(resolved.locale, options).format(normalizedValue);
    } catch {
        const fallbackOptions: Intl.NumberFormatOptions = {
            style: 'decimal',
            minimumFractionDigits: isCompact ? 0 : resolved.precision,
            maximumFractionDigits: resolved.precision,
        };
        return getCachedNumberFormat(PI_CURRENCY_DEFAULT_LOCALE, fallbackOptions).format(
            normalizedValue
        );
    }
}

export function parseCurrencyValue(raw: string, config?: PiCurrencyConfig): number | null {
    if (!raw || typeof raw !== 'string') {
        return null;
    }

    const boundedRaw =
        raw.length > PI_CURRENCY_MAX_INPUT_LENGTH
            ? raw.slice(0, PI_CURRENCY_MAX_INPUT_LENGTH)
            : raw;

    const resolved = resolveCurrencyConfig(config);
    const separators = getLocaleSeparators(resolved.locale);

    let normalized = boundedRaw
        .trim()
        .replace(PI_CURRENCY_UNICODE_MINUS_REGEX, '-')
        .replace(PI_CURRENCY_WHITESPACE_REGEX, '');

    if (!normalized) {
        return null;
    }

    const isNegative = resolved.allowNegative && normalized.includes('-');
    normalized = normalized.replaceAll('-', '');

    if (separators.group && separators.group !== separators.decimal) {
        normalized = normalized.replaceAll(separators.group, '');
    }

    if (separators.decimal && separators.decimal !== '.') {
        normalized = normalized.replaceAll(separators.decimal, '.');
    }

    normalized = normalized.replace(PI_CURRENCY_NON_NUMERIC_REGEX, '');

    if (!normalized || normalized === '.') {
        return null;
    }

    const dotIndex = normalized.indexOf('.');
    if (dotIndex !== -1) {
        const intPart = normalized.slice(0, dotIndex);
        const decPart = normalized.slice(dotIndex + 1).replaceAll('.', '');
        normalized = resolved.precision > 0 ? `${intPart}.${decPart}` : intPart;
    }

    if (!normalized || normalized === '.') {
        return null;
    }

    const signedString = isNegative ? `-${normalized}` : normalized;
    const parsed = Number(signedString);

    if (!Number.isFinite(parsed)) {
        return null;
    }

    const safeBounded =
        parsed > Number.MAX_SAFE_INTEGER
            ? Number.MAX_SAFE_INTEGER
            : parsed < -Number.MAX_SAFE_INTEGER
              ? -Number.MAX_SAFE_INTEGER
              : parsed;

    const rounded = Number(safeBounded.toFixed(resolved.precision));
    const clamped = clampCurrencyValue(rounded, resolved.min, resolved.max);
    const nonNegativeClamped = !resolved.allowNegative && clamped < 0 ? 0 : clamped;
    return Object.is(nonNegativeClamped, -0) ? 0 : nonNegativeClamped;
}

export function sanitizeCurrencyInput(
    raw: string,
    separators: IPiLocaleSeparators,
    precision: number,
    allowNegative: boolean
): string {
    const boundedRaw =
        raw.length > PI_CURRENCY_MAX_INPUT_LENGTH
            ? raw.slice(0, PI_CURRENCY_MAX_INPUT_LENGTH)
            : raw;
    const normalized = boundedRaw.replace(PI_CURRENCY_UNICODE_MINUS_REGEX, '-');
    let out = '';
    let hasDecimal = false;
    let intDigits = 0;
    let decDigits = 0;

    for (let i = 0; i < normalized.length; i++) {
        const ch = normalized[i];
        if (ch === '-' && allowNegative && out.length === 0) {
            out += '-';
        } else if (ch >= '0' && ch <= '9') {
            if (hasDecimal) {
                if (decDigits < precision) {
                    out += ch;
                    decDigits++;
                }
            } else if (intDigits < PI_CURRENCY_MAX_INTEGER_DIGITS) {
                out += ch;
                intDigits++;
            }
        } else if (ch === separators.decimal && precision > 0 && !hasDecimal) {
            hasDecimal = true;
            out += '.';
        }
    }

    return out;
}

export function formatCurrencyInputMask(
    canonical: string,
    separators: IPiLocaleSeparators,
    affixes?: IPiCurrencyAffixes
): string {
    if (!canonical) {
        return '';
    }

    if (canonical === '-') {
        return '-';
    }

    const isNegative = canonical.startsWith('-');
    const unsigned = isNegative ? canonical.slice(1) : canonical;
    const dotIndex = unsigned.indexOf('.');
    const intPart = dotIndex === -1 ? unsigned : unsigned.slice(0, dotIndex);
    const decPart = dotIndex === -1 ? '' : unsigned.slice(dotIndex + 1);

    const formattedInt = insertGroupSeparators(intPart, separators.group);
    const sign = isNegative ? '-' : '';
    const numberText =
        dotIndex !== -1
            ? `${sign}${formattedInt}${separators.decimal}${decPart}`
            : `${sign}${formattedInt}`;

    if (!affixes) {
        return numberText;
    }

    return isNegative
        ? `-${affixes.prefix}${numberText.slice(1)}${affixes.suffix}`
        : `${affixes.prefix}${numberText}${affixes.suffix}`;
}

export function countNumericCharsBeforeCaret(
    raw: string,
    caret: number,
    separators: IPiLocaleSeparators,
    precision: number,
    allowNegative: boolean
): number {
    const slice = raw.slice(0, Math.max(0, Math.min(caret, PI_CURRENCY_MAX_INPUT_LENGTH)));
    return sanitizeCurrencyInput(slice, separators, precision, allowNegative).length;
}

export function computeCurrencyCaretIndex(
    formatted: string,
    numericCharsBeforeCaret: number,
    decimalSeparator: string
): number {
    if (numericCharsBeforeCaret <= 0) {
        for (let i = 0; i < formatted.length; i++) {
            const ch = formatted[i];
            if ((ch >= '0' && ch <= '9') || ch === '-' || ch === decimalSeparator) {
                return i;
            }
        }
        return 0;
    }

    let seen = 0;
    for (let i = 0; i < formatted.length; i++) {
        const ch = formatted[i];
        if ((ch >= '0' && ch <= '9') || ch === '-' || ch === decimalSeparator) {
            seen++;
            if (seen >= numericCharsBeforeCaret) {
                return i + 1;
            }
        }
    }

    return formatted.length;
}

export function toOptionalNumber(value: unknown): number | undefined {
    if (value === undefined || value === null || value === '') {
        return undefined;
    }
    const parsed = typeof value === 'number' ? value : Number(value);
    return Number.isFinite(parsed) ? parsed : undefined;
}

export function toOptionalBoolean(value: unknown): boolean | undefined {
    if (value === undefined || value === null) {
        return undefined;
    }
    if (typeof value === 'boolean') {
        return value;
    }
    if (value === '' || value === 'true') {
        return true;
    }
    if (value === 'false') {
        return false;
    }
    return Boolean(value);
}

export function formatEditableCurrencyNumber(
    value: number,
    separators: IPiLocaleSeparators,
    precision: number
): string {
    const fixed =
        precision > 0 ? String(Number(value.toFixed(precision))) : String(Math.round(value));
    return separators.decimal === '.' ? fixed : fixed.replace('.', separators.decimal);
}
