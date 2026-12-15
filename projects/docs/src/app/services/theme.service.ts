import { Injectable, computed, inject } from '@angular/core';
import { PiThemePreset, PiThemeService } from '@ng-pi/base';

export interface IDocsThemePresetOption {
    readonly value: PiThemePreset;
    readonly labelKey: string;
}

@Injectable({
    providedIn: 'root',
})
export class ThemeService {
    private readonly _piTheme = inject(PiThemeService);

    readonly isDark = this._piTheme.isDark;
    readonly preset = this._piTheme.preset;
    readonly presets: readonly IDocsThemePresetOption[] = [
        { value: 'modern', labelKey: 'SHELL.PRESET_MODERN' },
        { value: 'pixel', labelKey: 'SHELL.PRESET_PIXEL' },
    ];
    readonly themeIcon = computed(() => (this.isDark() ? 'sun' : 'moon'));
    readonly themeLabel = computed(() =>
        this.isDark() ? 'Switch to light mode' : 'Switch to dark mode'
    );

    toggle(): void {
        this._piTheme.toggle();
    }

    setPreset(preset: PiThemePreset): void {
        this._piTheme.setPreset(preset);
    }
}
