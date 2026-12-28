import { Pipe, PipeTransform, inject } from '@angular/core';
import { PiCurrencyService } from './currency.service';
import type { PiCurrencyCode, PiCurrencyConfig } from './currency.types';

@Pipe({
    name: 'piCurrency',
    pure: true,
})
export class PiCurrencyPipe implements PipeTransform {
    private readonly _currencyService = inject(PiCurrencyService);

    transform(
        value: number | null | undefined,
        currencyOrConfig?: PiCurrencyCode | PiCurrencyConfig,
        compact?: boolean,
        locale?: string,
        precision?: number
    ): string {
        const baseConfig: PiCurrencyConfig =
            typeof currencyOrConfig === 'object' && currencyOrConfig !== null
                ? currencyOrConfig
                : currencyOrConfig
                  ? { currency: currencyOrConfig }
                  : {};

        const overrides: PiCurrencyConfig = {
            ...baseConfig,
            ...(compact !== undefined ? { compact } : {}),
            ...(locale !== undefined ? { locale } : {}),
            ...(precision !== undefined ? { precision } : {}),
        };

        return this._currencyService.format(value, overrides);
    }
}
