import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    PLATFORM_ID,
    computed,
    inject,
    signal,
} from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
import { InputComponent } from '@ng-pi/data-entry/input';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { AlertComponent } from '@ng-pi/feedback/alert';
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
    private readonly _destroyRef = inject(DestroyRef);
    private _copyTimer: ReturnType<typeof setTimeout> | null = null;
    private _destroyed = false;

    constructor() {
        this._destroyRef.onDestroy(() => {
            this._destroyed = true;
            if (this._copyTimer !== null) {
                clearTimeout(this._copyTimer);
                this._copyTimer = null;
            }
        });
    }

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
            name: '@ng-pi/base',
            peers: '@angular/core, @angular/common, rxjs',
            installCmd: 'npm install -E @ng-pi/base',
        },
        {
            name: '@ng-pi/navigation',
            peers: '@ng-pi/base',
            installCmd: 'npm install -E @ng-pi/base @ng-pi/navigation',
        },
        {
            name: '@ng-pi/data-entry',
            peers: '@ng-pi/base, @angular/forms',
            installCmd: 'npm install -E @ng-pi/base @ng-pi/data-entry',
        },
        {
            name: '@ng-pi/data-display',
            peers: '@ng-pi/base, @ng-pi/data-entry, @angular/forms',
            installCmd: 'npm install -E @ng-pi/base @ng-pi/data-entry @ng-pi/data-display',
        },
        {
            name: '@ng-pi/feedback',
            peers: '@ng-pi/base',
            installCmd: 'npm install -E @ng-pi/base @ng-pi/feedback',
        },
        {
            name: '@ng-pi/geo',
            peers: '@ng-pi/base, @ng-pi/data-entry, libphonenumber-js',
            installCmd: 'npm install -E @ng-pi/base @ng-pi/data-entry @ng-pi/geo libphonenumber-js',
        },
        {
            name: '@ng-pi/command',
            peers: '@ng-pi/base',
            installCmd: 'npm install -E @ng-pi/base @ng-pi/command',
        },
        {
            name: '@ng-pi/editor',
            peers: '@ng-pi/base, @ng-pi/data-entry, @angular/aria, @angular/forms',
            installCmd: 'npm install -E @ng-pi/base @ng-pi/data-entry @ng-pi/editor',
        },
        {
            name: '@ng-pi/otp-input',
            peers: '@ng-pi/base, @ng-pi/data-entry, @angular/forms',
            installCmd: 'npm install -E @ng-pi/base @ng-pi/data-entry @ng-pi/otp-input',
        },
        {
            name: '@ng-pi/rate',
            peers: '@ng-pi/base, @ng-pi/data-entry, @angular/forms',
            installCmd: 'npm install -E @ng-pi/base @ng-pi/data-entry @ng-pi/rate',
        },
        {
            name: '@ng-pi/transfer',
            peers: '@ng-pi/base, @ng-pi/data-entry, @angular/forms',
            installCmd: 'npm install -E @ng-pi/base @ng-pi/data-entry @ng-pi/transfer',
        },
        {
            name: '@ng-pi/qr',
            peers: '@ng-pi/base',
            installCmd: 'npm install -E @ng-pi/base @ng-pi/qr',
        },
        {
            name: '@ng-pi/calendar',
            peers: '@ng-pi/base',
            installCmd: 'npm install -E @ng-pi/base @ng-pi/calendar',
        },
        {
            name: '@ng-pi/schedule',
            peers: '@ng-pi/base',
            installCmd: 'npm install -E @ng-pi/base @ng-pi/schedule',
        },
        {
            name: '@ng-pi/tour',
            peers: '@ng-pi/base',
            installCmd: 'npm install -E @ng-pi/base @ng-pi/tour',
        },
        {
            name: '@ng-pi/watermark',
            peers: '@ng-pi/base',
            installCmd: 'npm install -E @ng-pi/base @ng-pi/watermark',
        },
        {
            name: '@ng-pi/calculator',
            peers: '@ng-pi/base, @ng-pi/data-entry, @ng-pi/data-display, @ng-pi/feedback',
            installCmd: 'npm install -E @ng-pi/base @ng-pi/data-entry @ng-pi/data-display @ng-pi/feedback @ng-pi/calculator',
        },
        {
            name: '@ng-pi/signal',
            peers: '@angular/core',
            installCmd: 'npm install -E @ng-pi/signal',
        },
    ];

    protected readonly ngAddSnippet = `# Recommended: automatically configure styles and providers
ng add @ng-pi/base

# Or install core packages manually
npm install -E @ng-pi/base @ng-pi/data-entry`;

    protected readonly firstComponentSnippet = `import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { InputComponent } from '@ng-pi/data-entry/input';

@Component({
    selector: 'app-welcome',
    imports: [ButtonComponent, InputComponent],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: \`
        <pi-input [(value)]="name" placeholder="Enter your name" />
        <button pi-button variant="primary" (click)="greet()">
            Hello {{ name() }}
        </button>
    \`,
})
export class WelcomeComponent {
    readonly name = signal('Angular');
    greet(): void {
        console.log('Welcome,', this.name());
    }
}`;

    protected readonly stylesSnippet = `/* src/styles.css */
@import "@ng-pi/base/styles/theme.css";

/* Option A: Per-component CSS (smallest bundle) */
@import "@ng-pi/base/button.css";
@import "@ng-pi/data-entry/input.css";

/* Option B: Full category stylesheets */
@import "@ng-pi/base/styles/base.css";
@import "@ng-pi/navigation/styles/navigation.css";
@import "@ng-pi/data-entry/styles/data-entry.css";
@import "@ng-pi/data-display/styles/data-display.css";
@import "@ng-pi/feedback/styles/feedback.css";
@import "@ng-pi/geo/styles/geo.css";

/* Standalone component packages (import only what you install) */
@import "@ng-pi/command/command.css";
@import "@ng-pi/editor/editor.css";
@import "@ng-pi/qr/qr.css";`;

    protected readonly signalFormsSnippet = `import { Component, signal } from '@angular/core';
import { form, FormField } from '@angular/forms/signals';
import { InputComponent } from '@ng-pi/data-entry/input';
import { PiSlider } from '@ng-pi/data-entry/slider';

@Component({
    selector: 'app-signal-form',
    imports: [FormField, InputComponent, PiSlider],
    template: \`
        <pi-input [formField]="profileForm.name" />
        <pi-slider [formField]="profileForm.score" />
    \`,
})
export class SignalFormComponent {
    readonly model = signal({ name: '', score: 50 });
    readonly profileForm = form(this.model);
}`;

    protected readonly tailwindBridgeSnippet = `/* src/styles.css (Tailwind v4 host app) */
@import "tailwindcss";
@import "@ng-pi/base/styles/theme.css";
@import "@ng-pi/base/styles/base.css";

@custom-variant dark (&:where([data-theme="dark"], [data-theme="dark"] *));

@theme inline {
    /* Map --color-pi-*, --radius-pi-*, --shadow-pi-*, --font-pi-sans */
    /* Do NOT re-declare --spacing, --font-sans, or --font-mono here (avoids CSS var cycles) */
    --color-pi-primary: var(--pi-primary);
    --font-pi-sans: var(--pi-font-sans);
}`;

    protected readonly themeSnippet = `// app.config.ts
import { providePiTheme } from '@ng-pi/base/theme';

export const appConfig = {
    providers: [providePiTheme({ defaultMode: 'system', preset: 'modern', density: 'default' })],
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
import { providePiGeo } from '@ng-pi/geo';

providePiGeo({
    countriesUrl: '/geo/countries.json',
    vnNewUrl: '/assets/geo/vn-new-2tier.json',
    vnOldUrl: '/assets/geo/vn-old-3tier.json',
    vnMappingUrl: '/assets/geo/vn-3to2-mapping.json',
    // Or custom async loaders:
    // loadCountries: () => import('./data/countries.json').then((m) => m.default),
    // loadVnNew: () => import('./data/vn-new.json').then((m) => m.default),
});`;

    protected readonly skillInstallSnippet = `npx skills add thanhtung1010/ng-pi-skills`;

    protected async copyCode(id: string, code: string): Promise<void> {
        if (!isPlatformBrowser(this._platformId)) return;
        try {
            if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
                return;
            }
            await navigator.clipboard.writeText(code);
            if (this._destroyed) return;
            this.copiedId.set(id);
            if (this._copyTimer !== null) {
                clearTimeout(this._copyTimer);
            }
            this._copyTimer = setTimeout(() => {
                this._copyTimer = null;
                if (this.copiedId() === id) {
                    this.copiedId.set(null);
                }
            }, 1800);
        } catch {
            // Clipboard unavailable
        }
    }
}
