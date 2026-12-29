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
import { ButtonComponent } from '@ng-pi/base/button';
import { DividerComponent } from '@ng-pi/base/divider';
import { FlexComponent } from '@ng-pi/base/flex';
import { IconComponent } from '@ng-pi/base/icon';
import { TypographyComponent } from '@ng-pi/base/typography';
import {
    isPiThemeDensity,
    isPiThemeMode,
    isPiThemePreset,
} from '@ng-pi/base/theme';
import { BadgeComponent } from '@ng-pi/data-display/badge';
import { PiCard } from '@ng-pi/data-display/card';
import {
    PiDescriptionsComponent,
    PiDescriptionsItemComponent,
} from '@ng-pi/data-display/descriptions';
import { PiSegmented } from '@ng-pi/data-display/segmented';
import { TagComponent } from '@ng-pi/data-display/tag';
import { PiColorPicker } from '@ng-pi/data-entry/color-picker';
import { InputComponent } from '@ng-pi/data-entry/input';
import { PiSlider } from '@ng-pi/data-entry/slider';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { AlertComponent } from '@ng-pi/feedback/alert';
import {
    IThemeSurfacePreset,
    THEME_STUDIO_DENSITY_OPTIONS,
    THEME_STUDIO_MODE_OPTIONS,
    THEME_STUDIO_PRESET_OPTIONS,
    THEME_STUDIO_PRIMARY_SWATCHES,
    THEME_STUDIO_SURFACE_PRESETS,
} from '../../services/theme-studio.constant';
import { ThemeStudioService } from '../../services/theme-studio.service';

@Component({
    selector: 'docs-theme-studio-page',
    imports: [
        AlertComponent,
        BadgeComponent,
        ButtonComponent,
        DividerComponent,
        FlexComponent,
        IconComponent,
        InputComponent,
        PiCard,
        PiColorPicker,
        PiDescriptionsComponent,
        PiDescriptionsItemComponent,
        PiSegmented,
        PiSlider,
        PiSwitch,
        TagComponent,
        TypographyComponent,
    ],
    templateUrl: './theme-studio.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class ThemeStudioPageComponent {
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    private readonly _destroyRef = inject(DestroyRef);
    protected readonly studio = inject(ThemeStudioService);

    protected readonly modeOptions = THEME_STUDIO_MODE_OPTIONS;
    protected readonly presetOptions = THEME_STUDIO_PRESET_OPTIONS;
    protected readonly densityOptions = THEME_STUDIO_DENSITY_OPTIONS;
    protected readonly primarySwatches = THEME_STUDIO_PRIMARY_SWATCHES;
    protected readonly surfacePresets = THEME_STUDIO_SURFACE_PRESETS;

    protected readonly previewNotifications = signal(true);
    protected readonly previewBordered = signal(true);
    protected readonly copied = signal(false);
    private _copyTimer: ReturnType<typeof setTimeout> | null = null;

    protected readonly radiusBadge = computed(() =>
        this.studio.isPixelPreset() ? '0px (Pixel locked)' : `${this.studio.activeRadius()}px`
    );

    constructor() {
        this._destroyRef.onDestroy(() => {
            if (this._copyTimer !== null) {
                clearTimeout(this._copyTimer);
                this._copyTimer = null;
            }
        });
    }

    protected onModeChange(value: string): void {
        if (isPiThemeMode(value)) {
            this.studio.setMode(value);
        }
    }

    protected onPresetChange(value: string): void {
        if (isPiThemePreset(value)) {
            this.studio.setPreset(value);
        }
    }

    protected onDensityChange(value: string): void {
        if (isPiThemeDensity(value)) {
            this.studio.setDensity(value);
        }
    }

    protected onPrimaryColorChange(hex: string): void {
        this.studio.setPrimaryColor(hex || null);
    }

    protected onSurfaceColorChange(hex: string): void {
        this.studio.setCustomSurfaceColor(hex || null);
    }

    protected onSelectSurfacePreset(preset: IThemeSurfacePreset): void {
        this.studio.selectSurfacePreset(preset);
    }

    protected onRadiusChange(val: number | readonly [number, number]): void {
        const next = Array.isArray(val) ? val[0] : val;
        this.studio.setRadius(next);
    }

    protected async onCopyCss(): Promise<void> {
        if (!this._isBrowser || !navigator.clipboard?.writeText) return;
        try {
            await navigator.clipboard.writeText(this.studio.generatedCss());
            this.copied.set(true);
            if (this._copyTimer !== null) {
                clearTimeout(this._copyTimer);
            }
            this._copyTimer = setTimeout(() => {
                this._copyTimer = null;
                this.copied.set(false);
            }, 1800);
        } catch {
            // Clipboard access unavailable
        }
    }
}
