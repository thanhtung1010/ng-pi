import { Injectable, computed, inject } from '@angular/core';
import { PiThemeDensity, PiThemeMode, PiThemePreset, PiThemeService } from '@ng-pi/base/theme';

export interface IDocsThemePresetOption {
    readonly value: PiThemePreset;
    readonly labelKey: string;
}

export interface IDocsThemeDensityOption {
    readonly value: PiThemeDensity;
    readonly labelKey: string;
}

@Injectable({
    providedIn: 'root',
})
export class ThemeService {
    private readonly _piTheme = inject(PiThemeService);

    readonly isDark = this._piTheme.isDark;
    readonly resolvedTheme = this._piTheme.resolvedTheme;
    readonly preset = this._piTheme.preset;
    readonly density = this._piTheme.density;
    readonly presets: readonly IDocsThemePresetOption[] = [
        { value: 'modern', labelKey: 'SHELL.PRESET_MODERN' },
        { value: 'pixel', labelKey: 'SHELL.PRESET_PIXEL' },
    ];
    readonly densities: readonly IDocsThemeDensityOption[] = [
        { value: 'compact', labelKey: 'SHELL.DENSITY_COMPACT' },
        { value: 'default', labelKey: 'SHELL.DENSITY_DEFAULT' },
        { value: 'comfortable', labelKey: 'SHELL.DENSITY_COMFORTABLE' },
    ];
    readonly themeIcon = computed(() => (this.isDark() ? 'sun' : 'moon'));
    readonly themeLabelKey = computed(() =>
        this.isDark() ? 'SHELL.SWITCH_TO_LIGHT' : 'SHELL.SWITCH_TO_DARK'
    );
    readonly themeLabel = computed(() =>
        this.isDark() ? 'Switch to light mode' : 'Switch to dark mode'
    );

    toggle(): void {
        this._piTheme.toggle();
    }

    setTheme(mode: PiThemeMode): void {
        this._piTheme.setTheme(mode);
    }

    setPreset(preset: PiThemePreset): void {
        this._piTheme.setPreset(preset);
    }

    setDensity(density: PiThemeDensity): void {
        this._piTheme.setDensity(density);
    }
}
