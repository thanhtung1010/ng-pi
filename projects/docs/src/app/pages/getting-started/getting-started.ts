import { isPlatformBrowser } from '@angular/common';
import { ChangeDetectionStrategy, Component, PLATFORM_ID, computed, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@pi/base/button';
import { IconComponent } from '@pi/base/icon';
import { InputComponent } from '@pi/data-entry/input';
import { PiSwitch } from '@pi/data-entry/switch';
import { AlertComponent } from '@pi/feedback/alert';
import { PiDocsCodeBlock } from '../../shared/code-block/docs-code-block';

interface IPackageRow {
    readonly name: string;
    readonly peers: string;
    readonly installCmd: string;
}

interface IAccentPreset {
    readonly id: 'purple' | 'blue' | 'emerald';
    readonly labelKey: string;
    readonly primary: string;
    readonly hover: string;
    readonly active: string;
    readonly ring: string;
}

@Component({
    selector: 'docs-getting-started-page',
    imports: [
        TranslatePipe,
        AlertComponent,
        ButtonComponent,
        IconComponent,
        InputComponent,
        PiSwitch,
        PiDocsCodeBlock,
    ],
    templateUrl: './getting-started.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GettingStartedPageComponent {
    private readonly _platformId = inject(PLATFORM_ID);

    protected readonly copiedId = signal<string | null>(null);
    protected readonly accentId = signal<'purple' | 'blue' | 'emerald'>('purple');
    protected readonly spacingPx = signal<'3px' | '4px' | '5px'>('4px');
    protected readonly previewInput = signal('123 Nguyen Hue');
    protected readonly previewChecked = signal(true);

    protected readonly accentPresets: readonly IAccentPreset[] = [
        {
            id: 'purple',
            labelKey: 'GETTING_STARTED.TOKENS.PRESET_PURPLE',
            primary: '#6622cc',
            hover: '#571cb0',
            active: '#481594',
            ring: 'rgba(102, 34, 204, 0.25)',
        },
        {
            id: 'blue',
            labelKey: 'GETTING_STARTED.TOKENS.PRESET_BLUE',
            primary: '#0284c7',
            hover: '#0369a1',
            active: '#075985',
            ring: 'rgba(2, 132, 199, 0.25)',
        },
        {
            id: 'emerald',
            labelKey: 'GETTING_STARTED.TOKENS.PRESET_EMERALD',
            primary: '#059669',
            hover: '#047857',
            active: '#065f46',
            ring: 'rgba(5, 150, 105, 0.25)',
        },
    ];

    protected readonly spacingPresets: readonly ('3px' | '4px' | '5px')[] = ['3px', '4px', '5px'];

    protected readonly activeAccent = computed(
        () => this.accentPresets.find((p) => p.id === this.accentId()) ?? this.accentPresets[0],
    );

    protected readonly packages: readonly IPackageRow[] = [
        {
            name: '@pi/base',
            peers: '@angular/core, @angular/common, rxjs',
            installCmd: 'npm install -E @pi/base',
        },
        {
            name: '@pi/navigation',
            peers: '@pi/base',
            installCmd: 'npm install -E @pi/base @pi/navigation',
        },
        {
            name: '@pi/data-entry',
            peers: '@pi/base, @angular/forms',
            installCmd: 'npm install -E @pi/base @pi/data-entry',
        },
        {
            name: '@pi/data-display',
            peers: '@pi/base, @pi/data-entry, @angular/forms',
            installCmd: 'npm install -E @pi/base @pi/data-entry @pi/data-display',
        },
        {
            name: '@pi/feedback',
            peers: '@pi/base',
            installCmd: 'npm install -E @pi/base @pi/feedback',
        },
        {
            name: '@pi/geo',
            peers: '@pi/base, @pi/data-entry, google-libphonenumber',
            installCmd: 'npm install -E @pi/base @pi/data-entry @pi/geo google-libphonenumber',
        },
    ];

    protected readonly stylesSnippet = `/* src/styles.css */
@import "@pi/base/styles/theme.css";
@import "@pi/base/styles/base.css";

/* Import only the category stylesheets your app uses */
@import "@pi/navigation/styles/navigation.css";
@import "@pi/data-entry/styles/data-entry.css";
@import "@pi/data-display/styles/data-display.css";
@import "@pi/feedback/styles/feedback.css";
@import "@pi/geo/styles/geo.css";`;

    protected readonly tailwindBridgeSnippet = `/* src/styles.css (Tailwind v4 host app) */
@import "tailwindcss";
@import "@pi/base/styles/theme.css";
@import "@pi/base/styles/base.css";

@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));

@theme inline {
    /* Map --color-pi-*, --radius-pi-*, --shadow-pi-*, --font-pi-sans */
    /* Do NOT re-declare --spacing, --font-sans, or --font-mono here (avoids CSS var cycles) */
    --color-pi-primary: var(--pi-primary);
    --font-pi-sans: var(--pi-font-sans);
}`;

    protected readonly themeSnippet = `// app.config.ts
import { providePiTheme } from '@pi/base';

export const appConfig = {
    providers: [providePiTheme({ defaultTheme: 'system', defaultPreset: 'modern' })],
};

// In any component:
// private readonly theme = inject(PiThemeService);
// this.theme.setTheme('dark');    // 'light' | 'dark' | 'system' -> sets [data-theme="dark"]
// this.theme.setPreset('pixel');  // 'modern' | 'pixel' -> sets [data-theme-preset]`;

    protected readonly tokensSnippet = `:root {
    --primary: #0284c7;      /* Overrides --pi-primary */
    --spacing: 4px;          /* Flows into --pi-spacing */
    --font-sans: "Inter", sans-serif;
    --font-mono: "JetBrains Mono", monospace;
    --radius-md: 8px;
}`;

    protected readonly i18nSnippet = `// app.config.ts
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideTranslateService } from '@ngx-translate/core';
import { provideTranslateHttpLoader } from '@ngx-translate/http-loader';

provideHttpClient(withFetch()),
provideTranslateService({
    lang: 'en',
    fallbackLang: 'en',
    loader: provideTranslateHttpLoader({ prefix: '/i18n/', suffix: '.json' }),
});

// template.html
<pi-country-select
    [locale]="activeLang()"
    [placeholder]="'FORM.COUNTRY_PLACEHOLDER' | translate"
    [emptyText]="'FORM.NO_COUNTRY' | translate"
/>`;

    protected readonly geoSnippet = `// app.config.ts
import { providePiGeo } from '@pi/geo';

providePiGeo({
    countriesUrl: '/geo/countries.json',
    vnNewUrl: '/assets/geo/vn-new-2tier.json',
    vnOldUrl: '/assets/geo/vn-old-3tier.json',
    vnMappingUrl: '/assets/geo/vn-3to2-mapping.json',
    // Or custom async loaders:
    // loadCountries: () => import('./data/countries.json').then((m) => m.default),
    // loadVnNew: () => import('./data/vn-new.json').then((m) => m.default),
});`;

    protected async copyCode(id: string, code: string): Promise<void> {
        if (!isPlatformBrowser(this._platformId)) return;
        try {
            await navigator.clipboard?.writeText(code);
            this.copiedId.set(id);
            setTimeout(() => {
                if (this.copiedId() === id) {
                    this.copiedId.set(null);
                }
            }, 1800);
        } catch {
            // Clipboard unavailable
        }
    }
}
