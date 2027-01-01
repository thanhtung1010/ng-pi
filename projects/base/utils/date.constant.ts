export const PI_DATE_VALUE_FORMAT = {
    ISO: 'iso',
    DATE: 'date',
} as const;

export const PI_DATE_VALUE_FORMATS: ReadonlySet<string> = new Set(
    Object.values(PI_DATE_VALUE_FORMAT)
);

export const ISO_YMD_REGEX = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/;

export const ISO_DATETIME_REGEX =
    /^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})(?::(\d{2})(?:\.(\d{1,3}))?)?(Z|[+-]\d{2}:?\d{2})?$/;

export const COMPACT_TZ_OFFSET_REGEX = /([+-]\d{2})(\d{2})$/;
