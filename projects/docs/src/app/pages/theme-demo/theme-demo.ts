import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiThemeDensity, PiThemePreset, PiThemeService } from '@ng-pi/base/theme';
import { PiColorPicker } from '@ng-pi/data-entry/color-picker';
import { InputComponent } from '@ng-pi/data-entry/input';
import { PiSlider } from '@ng-pi/data-entry/slider';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-theme-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, ButtonComponent, PiColorPicker, PiSlider, InputComponent],
    templateUrl: './theme-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class ThemeDemoPageComponent {
    protected readonly theme = inject(PiThemeService);

    protected readonly densityOptions: readonly { readonly value: PiThemeDensity; readonly label: string }[] = [
        { value: 'compact', label: 'Compact' },
        { value: 'default', label: 'Default' },
        { value: 'comfortable', label: 'Comfortable' },
    ];

    protected readonly presetOptions: readonly { readonly value: PiThemePreset; readonly label: string }[] = [
        { value: 'modern', label: 'Modern' },
        { value: 'pixel', label: 'Pixel' },
    ];

    protected readonly activeColor = computed(() => this.theme.primaryColor() ?? '#6622cc');
    protected readonly activeRadius = computed(() => this.theme.radius() ?? 8);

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

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'preset', kind: 'input', type: "'modern' | 'pixel'", defaultValue: "'modern'", description: 'Visual token preset applied via data-theme-preset.' },
        { name: 'density', kind: 'input', type: "'compact' | 'default' | 'comfortable'", defaultValue: "'default'", description: 'Injects --pi-spacing and --pi-control-* heights via data-density.' },
        { name: 'primaryColor', kind: 'input', type: 'string | undefined', defaultValue: 'undefined', description: 'Dynamically computes light/dark primary & sweet shades on DOCUMENT.' },
        { name: 'radius', kind: 'input', type: 'number | undefined', defaultValue: 'undefined', description: 'Overrides --pi-radius-sm/md/lg/xl dynamically in pixels.' },
    ];
}
