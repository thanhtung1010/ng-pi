import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import {
    PI_THEME_DENSITY,
    PI_THEME_MODE,
    PI_THEME_PRESET,
    PiThemeDensity,
    PiThemeMode,
    PiThemePreset,
    PiThemeService,
} from '@ng-pi/base/theme';
import { PiColorPicker } from '@ng-pi/data-entry/color-picker';
import { InputComponent } from '@ng-pi/data-entry/input';
import { PiSlider } from '@ng-pi/data-entry/slider';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

interface IThemeModeOption {
    readonly value: PiThemeMode;
    readonly label: string;
}

interface IThemePresetOption {
    readonly value: PiThemePreset;
    readonly label: string;
}

interface IThemeDensityOption {
    readonly value: PiThemeDensity;
    readonly label: string;
}

@Component({
    selector: 'docs-theme-demo-page',
    imports: [
        DemoCardComponent,
        ApiTableComponent,
        ButtonComponent,
        PiColorPicker,
        PiSlider,
        InputComponent,
    ],
    templateUrl: './theme-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class ThemeDemoPageComponent {
    protected readonly theme = inject(PiThemeService);

    protected readonly modeOptions: readonly IThemeModeOption[] = [
        { value: PI_THEME_MODE.LIGHT, label: 'Light' },
        { value: PI_THEME_MODE.DARK, label: 'Dark' },
        { value: PI_THEME_MODE.SYSTEM, label: 'System' },
    ];

    protected readonly densityOptions: readonly IThemeDensityOption[] = [
        { value: PI_THEME_DENSITY.COMPACT, label: 'Compact' },
        { value: PI_THEME_DENSITY.DEFAULT, label: 'Default' },
        { value: PI_THEME_DENSITY.COMFORTABLE, label: 'Comfortable' },
    ];

    protected readonly presetOptions: readonly IThemePresetOption[] = [
        { value: PI_THEME_PRESET.MODERN, label: 'Modern' },
        { value: PI_THEME_PRESET.PIXEL, label: 'Pixel' },
    ];

    protected readonly isPixelPreset = computed(() => this.theme.preset() === PI_THEME_PRESET.PIXEL);
    protected readonly activeColor = computed(() => this.theme.primaryColor() ?? '#6622cc');
    protected readonly activeRadius = computed(() => this.theme.radius() ?? 8);
    protected readonly radiusLabel = computed(() =>
        this.isPixelPreset() ? '0px (locked by Pixel preset)' : `${this.activeRadius()}px`
    );

    protected onPrimaryColorChange(hex: string): void {
        this.theme.setPrimaryColor(hex || null);
    }

    protected onRadiusChange(val: number | readonly [number, number]): void {
        const next = Array.isArray(val) ? val[0] : val;
        this.theme.setRadius(next);
    }

    protected onResetTheme(): void {
        this.theme.resetCustomTokens();
        this.theme.setPreset('modern');
    }

    protected readonly providerCode = `import { ApplicationConfig } from '@angular/core';
import { providePiTheme } from '@ng-pi/base/theme';
import { providePiIcon } from '@ng-pi/base/icon';

export const appConfig: ApplicationConfig = {
    providers: [
        providePiTheme({
            preset: 'modern',
            density: 'default',
            primaryColor: '#6622cc',
            radius: 8,
        }),
        providePiIcon({ spriteUrl: '/assets/svg/sprite.svg' }),
    ],
};`;

    protected readonly schematicsCode = `# Install and wire theme/base styles + app.config.ts providers automatically
ng add @ng-pi/base

# Scaffold a Signal-based CRUD table using PiTable, PiModal & PiForm
ng g @ng-pi/base:crud-table users`;

    protected readonly ssrInitCode = `import { PI_THEME_INIT_SCRIPT, getPiThemeInitScript } from '@ng-pi/base/theme';

// Default storage keys ('pi-theme', 'pi-theme-preset', 'pi-theme-density')
console.log(PI_THEME_INIT_SCRIPT);

// Or customize keys, defaults, and CSP nonce before placing in <head>:
const scriptTag = getPiThemeInitScript({
    storageKey: 'my-theme',
    presetStorageKey: 'my-preset',
    densityStorageKey: 'my-density',
    defaultMode: 'system',
    defaultPreset: 'modern',
    defaultDensity: 'default',
    nonce: 'your-csp-nonce',
});

// Preload your icon sprite in <head> alongside stylesheets:
// <link rel="preload" href="/assets/svg/sprite.svg" as="fetch" crossorigin="anonymous" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'preset',
            kind: 'input',
            type: "'modern' | 'pixel'",
            defaultValue: "'modern'",
            description: 'Visual token preset applied via data-theme-preset.',
        },
        {
            name: 'density',
            kind: 'input',
            type: "'compact' | 'default' | 'comfortable'",
            defaultValue: "'default'",
            description: 'Injects --pi-spacing and --pi-control-* heights via data-density.',
        },
        {
            name: 'primaryColor',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'Dynamically computes light/dark primary & sweet shades on DOCUMENT.',
        },
        {
            name: 'radius',
            kind: 'input',
            type: 'number | undefined',
            defaultValue: 'undefined',
            description: 'Overrides --pi-radius-sm/md/lg/xl dynamically in pixels (modern preset).',
        },
        {
            name: 'defaultMode',
            kind: 'input',
            type: "'light' | 'dark' | 'system'",
            defaultValue: "'system'",
            description: 'Initial color mode when no persisted preference exists in localStorage.',
        },
        {
            name: 'updateTheme(update)',
            kind: 'method',
            type: '(update: IPiThemeUpdate) => void',
            defaultValue: '—',
            description: 'Updates mode, preset, density, primaryColor, and radius in one call.',
        },
        {
            name: 'resetCustomTokens()',
            kind: 'method',
            type: '() => void',
            defaultValue: '—',
            description: 'Clears runtime primaryColor/radius overrides and resets density to default.',
        },
    ];
}
