import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { PI_CURRENCY_CONFIG } from './currency.constants';
import type { PiCurrencyConfig } from './currency.types';

export function providePiCurrency(config: PiCurrencyConfig): EnvironmentProviders {
    return makeEnvironmentProviders([
        {
            provide: PI_CURRENCY_CONFIG,
            useValue: config,
        },
    ]);
}
