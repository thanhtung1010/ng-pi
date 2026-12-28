import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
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
    readonly labelKey: string;
}

interface IThemePresetOption {
    readonly value: PiThemePreset;
    readonly labelKey: string;
}

interface IThemeDensityOption {
    readonly value: PiThemeDensity;
    readonly labelKey: string;
}

@Component({
    selector: 'docs-theme-demo-page',
    imports: [
        TranslatePipe,
        DemoCardComponent,
        ApiTableComponent,
        ButtonComponent,
        IconComponent,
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
        { value: PI_THEME_MODE.LIGHT, labelKey: 'THEME_GUIDE.MODES.LIGHT' },
        { value: PI_THEME_MODE.DARK, labelKey: 'THEME_GUIDE.MODES.DARK' },
        { value: PI_THEME_MODE.SYSTEM, labelKey: 'THEME_GUIDE.MODES.SYSTEM' },
    ];

    protected readonly densityOptions: readonly IThemeDensityOption[] = [
        { value: PI_THEME_DENSITY.COMPACT, labelKey: 'SHELL.DENSITY_COMPACT' },
        { value: PI_THEME_DENSITY.DEFAULT, labelKey: 'SHELL.DENSITY_DEFAULT' },
        { value: PI_THEME_DENSITY.COMFORTABLE, labelKey: 'SHELL.DENSITY_COMFORTABLE' },
    ];

    protected readonly presetOptions: readonly IThemePresetOption[] = [
        { value: PI_THEME_PRESET.MODERN, labelKey: 'SHELL.PRESET_MODERN' },
        { value: PI_THEME_PRESET.PIXEL, labelKey: 'SHELL.PRESET_PIXEL' },
    ];

    protected readonly isPixelPreset = computed(() => this.theme.preset() === PI_THEME_PRESET.PIXEL);
    protected readonly activeColor = computed(() => this.theme.primaryColor() ?? '#6622cc');
    protected readonly activeRadius = computed(() => this.theme.radius() ?? 8);
    protected readonly radiusValueText = computed(() => `${this.activeRadius()}px`);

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
            description: 'THEME_GUIDE.API.PRESET',
        },
        {
            name: 'density',
            kind: 'input',
            type: "'compact' | 'default' | 'comfortable'",
            defaultValue: "'default'",
            description: 'THEME_GUIDE.API.DENSITY',
        },
        {
            name: 'primaryColor',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'THEME_GUIDE.API.PRIMARY_COLOR',
        },
        {
            name: 'radius',
            kind: 'input',
            type: 'number | undefined',
            defaultValue: 'undefined',
            description: 'THEME_GUIDE.API.RADIUS',
        },
        {
            name: 'defaultMode',
            kind: 'input',
            type: "'light' | 'dark' | 'system'",
            defaultValue: "'system'",
            description: 'THEME_GUIDE.API.DEFAULT_MODE',
        },
        {
            name: 'updateTheme(update)',
            kind: 'method',
            type: '(update: IPiThemeUpdate) => void',
            defaultValue: '—',
            description: 'THEME_GUIDE.API.UPDATE_THEME',
        },
        {
            name: 'resetCustomTokens()',
            kind: 'method',
            type: '() => void',
            defaultValue: '—',
            description: 'THEME_GUIDE.API.RESET_CUSTOM_TOKENS',
        },
    ];
}
