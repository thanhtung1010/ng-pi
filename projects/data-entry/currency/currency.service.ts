import { Injectable, inject, signal } from '@angular/core';
import { PI_CURRENCY_CONFIG } from './currency.constants';
import type { IPiResolvedCurrencyConfig, PiCurrencyConfig } from './currency.types';
import {
    formatCurrencyValue,
    parseCurrencyValue,
    resolveCurrencyConfig,
} from './currency.utils';

@Injectable({ providedIn: 'root' })
export class PiCurrencyService {
    private readonly _initialConfig = inject(PI_CURRENCY_CONFIG, { optional: true }) ?? undefined;
    private readonly _config = signal<IPiResolvedCurrencyConfig>(
        resolveCurrencyConfig(this._initialConfig)
    );

    readonly config = this._config.asReadonly();

    configure(config: PiCurrencyConfig): void {
        this._config.set(resolveCurrencyConfig(config, this._config()));
    }

    resolveConfig(overrides?: PiCurrencyConfig): IPiResolvedCurrencyConfig {
        return resolveCurrencyConfig(overrides, this._config());
    }

    format(value: number | null | undefined, overrides?: PiCurrencyConfig): string {
        return formatCurrencyValue(value, this.resolveConfig(overrides));
    }

    parse(raw: string, overrides?: PiCurrencyConfig): number | null {
        return parseCurrencyValue(raw, this.resolveConfig(overrides));
    }
}
