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
import { RouterLink } from '@angular/router';
import { ButtonComponent } from '@ng-pi/base/button';
import { DividerComponent } from '@ng-pi/base/divider';
import { FlexComponent } from '@ng-pi/base/flex';
import { TypographyComponent } from '@ng-pi/base/typography';
import {
    isPiThemeDensity,
    isPiThemeMode,
    isPiThemePreset,
} from '@ng-pi/base/theme';
import { PiSegmented } from '@ng-pi/data-display/segmented';
import { TagComponent } from '@ng-pi/data-display/tag';
import { PiColorPicker } from '@ng-pi/data-entry/color-picker';
import { PiSlider } from '@ng-pi/data-entry/slider';
import { PiDrawer, PiDrawerFooterDirective } from '@ng-pi/feedback/drawer';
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
    selector: 'docs-theme-studio-drawer',
    imports: [
        RouterLink,
        ButtonComponent,
        DividerComponent,
        FlexComponent,
        PiColorPicker,
        PiDrawer,
        PiDrawerFooterDirective,
        PiSegmented,
        PiSlider,
        TagComponent,
        TypographyComponent,
    ],
    templateUrl: './theme-studio-drawer.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class DocsThemeStudioDrawerComponent {
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    private readonly _destroyRef = inject(DestroyRef);
    protected readonly studio = inject(ThemeStudioService);

    protected readonly modeOptions = THEME_STUDIO_MODE_OPTIONS;
    protected readonly presetOptions = THEME_STUDIO_PRESET_OPTIONS;
    protected readonly densityOptions = THEME_STUDIO_DENSITY_OPTIONS;
    protected readonly primarySwatches = THEME_STUDIO_PRIMARY_SWATCHES;
    protected readonly surfacePresets = THEME_STUDIO_SURFACE_PRESETS;

    protected readonly copied = signal(false);
    private _copyTimer: ReturnType<typeof setTimeout> | null = null;

    protected readonly radiusLabel = computed(() =>
        this.studio.isPixelPreset() ? 'Locked to 0px (Pixel)' : `${this.studio.activeRadius()}px`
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
