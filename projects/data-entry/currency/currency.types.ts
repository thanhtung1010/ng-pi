export type PiCurrencyPresetCode = 'VND' | 'USD' | 'EUR' | 'JPY' | 'KRW';

export type PiCurrencyCode = PiCurrencyPresetCode | (string & {});

export type PiCurrencyFormatOn = 'input' | 'blur';

export type PiCurrencyDisplay = 'symbol' | 'narrowSymbol' | 'code' | 'name' | 'none';

export type PiCurrencyNotation = 'standard' | 'compact';

export interface IPiLocaleSeparators {
    readonly group: string;
    readonly decimal: string;
}

export interface IPiCurrencyAffixes {
    readonly prefix: string;
    readonly suffix: string;
}

export interface IPiCurrencyPreset {
    readonly code: PiCurrencyPresetCode;
    readonly locale: string;
    readonly symbol: string;
    readonly precision: number;
}

export interface IPiCurrencyConfig {
    readonly currency?: PiCurrencyCode;
    readonly locale?: string;
    readonly precision?: number;
    readonly min?: number;
    readonly max?: number;
    readonly allowNegative?: boolean;
    readonly showSymbol?: boolean;
    readonly currencyDisplay?: PiCurrencyDisplay;
    readonly notation?: PiCurrencyNotation;
    readonly compact?: boolean;
    readonly emptyFallback?: string;
}

export type PiCurrencyConfig = IPiCurrencyConfig;

export interface IPiResolvedCurrencyConfig {
    readonly currency: string;
    readonly locale: string;
    readonly precision: number;
    readonly allowNegative: boolean;
    readonly showSymbol: boolean;
    readonly currencyDisplay: PiCurrencyDisplay;
    readonly notation: PiCurrencyNotation;
    readonly emptyFallback: string;
    readonly min?: number;
    readonly max?: number;
}
