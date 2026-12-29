import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { Injectable, PLATFORM_ID, computed, effect, inject, signal } from '@angular/core';
import {
    PI_THEME_PRESET,
    PiThemeDensity,
    PiThemeMode,
    PiThemePreset,
    PiThemeService,
} from '@ng-pi/base/theme';
import {
    IThemeSurfacePreset,
    THEME_STUDIO_DEFAULT_PRIMARY,
    THEME_STUDIO_DEFAULT_RADIUS,
    THEME_STUDIO_SURFACE_KEYS,
    THEME_STUDIO_SURFACE_PRESETS,
} from './theme-studio.constant';
import { buildThemeStudioCssSnippet } from './theme-studio.util';

@Injectable({
    providedIn: 'root',
})
export class ThemeStudioService {
    private readonly _piTheme = inject(PiThemeService);
    private readonly _document = inject(DOCUMENT);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly drawerOpen = signal(false);
    readonly surfacePresetId = signal<string>('default');
    readonly customSurfaceColor = signal<string | null>(null);

    readonly mode = this._piTheme.mode;
    readonly resolvedTheme = this._piTheme.resolvedTheme;
    readonly preset = this._piTheme.preset;
    readonly density = this._piTheme.density;
    readonly primaryColor = this._piTheme.primaryColor;
    readonly radius = this._piTheme.radius;

    readonly isPixelPreset = computed(() => this.preset() === PI_THEME_PRESET.PIXEL);
    readonly activePrimaryHex = computed(
        () => this.primaryColor() ?? THEME_STUDIO_DEFAULT_PRIMARY
    );
    readonly activeRadius = computed(() => this.radius() ?? THEME_STUDIO_DEFAULT_RADIUS);

    readonly activeSurfaceTokens = computed<{
        readonly surface: string | null;
        readonly bg: string | null;
        readonly subtle: string | null;
    }>(() => {
        const custom = this.customSurfaceColor();
        if (custom) {
            return {
                surface: custom,
                bg: null,
                subtle: null,
            };
        }
        const presetId = this.surfacePresetId();
        if (presetId === 'default') {
            return { surface: null, bg: null, subtle: null };
        }
        const found = THEME_STUDIO_SURFACE_PRESETS.find((p) => p.id === presetId);
        if (!found) {
            return { surface: null, bg: null, subtle: null };
        }
        const isDark = this.resolvedTheme() === 'dark';
        return {
            surface: isDark ? found.darkSurface : found.lightSurface,
            bg: isDark ? found.darkBg : found.lightBg,
            subtle: isDark ? found.darkSubtle : found.lightSubtle,
        };
    });

    readonly activeSurfaceHex = computed(() => {
        const custom = this.customSurfaceColor();
        if (custom) return custom;
        const tokens = this.activeSurfaceTokens();
        if (tokens.surface) return tokens.surface;
        return this.resolvedTheme() === 'dark' ? '#141418' : '#ffffff';
    });

    readonly generatedCss = computed(() => {
        const surfaces = this.activeSurfaceTokens();
        return buildThemeStudioCssSnippet({
            resolvedTheme: this.resolvedTheme(),
            preset: this.preset(),
            density: this.density(),
            primaryColor: this.primaryColor(),
            surfaceColor: surfaces.surface,
            canvasColor: surfaces.bg,
            subtleColor: surfaces.subtle,
            radius: this.radius(),
        });
    });

    constructor() {
        effect(() => {
            const tokens = this.activeSurfaceTokens();
            this._applySurfaceTokens(tokens.surface, tokens.bg, tokens.subtle);
        });
    }

    openDrawer(): void {
        this.drawerOpen.set(true);
    }

    closeDrawer(): void {
        this.drawerOpen.set(false);
    }

    setMode(mode: PiThemeMode): void {
        this._piTheme.setTheme(mode);
    }

    setPreset(preset: PiThemePreset): void {
        this._piTheme.setPreset(preset);
    }

    setDensity(density: PiThemeDensity): void {
        this._piTheme.setDensity(density);
    }

    setPrimaryColor(hex: string | null): void {
        this._piTheme.setPrimaryColor(hex);
    }

    setRadius(radiusPx: number | null): void {
        this._piTheme.setRadius(radiusPx);
    }

    selectSurfacePreset(preset: IThemeSurfacePreset): void {
        this.customSurfaceColor.set(null);
        this.surfacePresetId.set(preset.id);
    }

    setCustomSurfaceColor(hex: string | null): void {
        const trimmed = hex?.trim() ?? '';
        if (!trimmed) {
            this.customSurfaceColor.set(null);
            return;
        }
        this.surfacePresetId.set('custom');
        this.customSurfaceColor.set(trimmed);
    }

    resetAll(): void {
        this._piTheme.resetCustomTokens();
        this._piTheme.setPreset(PI_THEME_PRESET.MODERN);
        this.customSurfaceColor.set(null);
        this.surfacePresetId.set('default');
    }

    private _applySurfaceTokens(
        surface: string | null,
        bg: string | null,
        subtle: string | null
    ): void {
        if (!this._isBrowser) return;
        const root = this._document?.documentElement;
        if (!root) return;

        if (!surface && !bg && !subtle) {
            for (const key of THEME_STUDIO_SURFACE_KEYS) {
                root.style.removeProperty(key);
            }
            return;
        }

        if (surface) {
            root.style.setProperty('--pi-surface', surface);
        } else {
            root.style.removeProperty('--pi-surface');
        }
        if (bg) {
            root.style.setProperty('--pi-bg', bg);
        } else {
            root.style.removeProperty('--pi-bg');
        }
        if (subtle) {
            root.style.setProperty('--pi-bg-subtle', subtle);
        } else {
            root.style.removeProperty('--pi-bg-subtle');
        }
    }
}
