import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
import { PiCard } from '@ng-pi/data-display/card';
import { PiCurrencyPipe } from '@ng-pi/data-entry/currency';
import { AlertComponent } from '@ng-pi/feedback/alert';
import { LanguageService } from '../../services/language.service';
import { PiDocsCodeBlock } from '../../shared/code-block/docs-code-block';

@Component({
    selector: 'docs-i18n-page',
    imports: [
        TranslatePipe,
        AlertComponent,
        ButtonComponent,
        IconComponent,
        PiCard,
        PiCurrencyPipe,
        PiDocsCodeBlock,
    ],
    templateUrl: './docs-i18n.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class DocsI18nPageComponent {
    protected readonly languageService = inject(LanguageService);
    protected readonly sampleAmount = signal(12500000);
    protected readonly usdAmount = signal(18450.75);

    protected readonly activeLocaleLabel = computed(() =>
        this.languageService.isVietnamese() ? 'vi-VN (Tiếng Việt)' : 'en-US (English)'
    );

    protected readonly activeCurrencyCode = computed<'VND' | 'USD'>(() =>
        this.languageService.isVietnamese() ? 'VND' : 'USD'
    );

    protected readonly translateSetupCode = `// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

export const appConfig: ApplicationConfig = {
    providers: [
        provideHttpClient(withFetch()),
        provideTranslateService({
            lang: 'en',
            fallbackLang: 'en',
            loader: provideTranslateHttpLoader({
                prefix: '/i18n/',
                suffix: '.json',
            }),
        }),
    ],
};`;

    protected readonly languageServiceCode = `// language.service.ts (SSR-safe EN / VI switcher)
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export type AppLang = 'en' | 'vi';

@Injectable({ providedIn: 'root' })
export class LanguageService {
    private readonly platformId = inject(PLATFORM_ID);
    private readonly document = inject(DOCUMENT);
    private readonly translate = inject(TranslateService);

    readonly lang = signal<AppLang>('en');

    setLanguage(next: AppLang): void {
        this.lang.set(next);
        this.translate.use(next);
        if (isPlatformBrowser(this.platformId)) {
            this.document.documentElement.lang = next;
            localStorage.setItem('app-lang', next);
        }
    }
}`;

    protected readonly currencyProviderCode = `// app.config.ts
import { ApplicationConfig } from '@angular/core';
import { providePiCurrency } from '@ng-pi/data-entry/currency';

export const appConfig: ApplicationConfig = {
    providers: [
        // Configure global default currency & locale formatting
        providePiCurrency({
            currency: 'VND',      // 'VND' | 'USD' | 'EUR' | 'JPY' | 'KRW'
            locale: 'vi-VN',
            precision: 0,
            showSymbol: true,
        }),
    ],
};

// Component template usage:
// <pi-input piCurrency currency="VND" [formControl]="priceCtrl" />
// {{ 12500000 | piCurrency:'VND' }}        -> 12.500.000 ₫
// {{ 12500000 | piCurrency:'VND':true }}   -> 12,5 Tr ₫
// {{ 18450.75 | piCurrency:'USD' }}        -> $18,450.75`;

    protected readonly geoLocaleCode = `<!-- Bind component inputs & @ng-pi/geo [locale] to your active language signal -->
<pi-country-select
    [locale]="languageService.lang()"
    [placeholder]="'GEO.COUNTRY_SELECT.PLACEHOLDER' | translate"
    [searchPlaceholder]="'GEO.COUNTRY_SELECT.SEARCH' | translate"
    [emptyText]="'GEO.COUNTRY_SELECT.EMPTY' | translate"
/>`;

    protected onSelectLang(lang: 'en' | 'vi'): void {
        this.languageService.setLanguage(lang);
    }
}
