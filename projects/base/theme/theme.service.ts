import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    DestroyRef,
    type EnvironmentProviders,
    Injectable,
    PLATFORM_ID,
    computed,
    inject,
    makeEnvironmentProviders,
    provideAppInitializer,
    signal,
} from '@angular/core';
import {
    PI_DENSITY_OVERRIDE_KEYS,
    PI_PRIMARY_OVERRIDE_KEYS,
    PI_RADIUS_OVERRIDE_KEYS,
    PI_THEME_CONFIG,
} from './theme.constant';
import {
    IPiThemeConfig,
    IPiThemeUpdate,
    PI_DENSITY_TOKEN_MAP,
    PI_RESOLVED_THEME,
    PI_THEME_DENSITY,
    PI_THEME_MODE,
    PI_THEME_PRESET,
    PiResolvedTheme,
    PiThemeDensity,
    PiThemeMode,
    PiThemePreset,
    isPiThemeDensity,
    isPiThemeMode,
    isPiThemePreset,
} from './theme.types';
import {
    DEFAULT_PI_THEME_DENSITY_STORAGE_KEY,
    DEFAULT_PI_THEME_PRESET_STORAGE_KEY,
    DEFAULT_PI_THEME_STORAGE_KEY,
} from './theme-init';
import { computePrimaryPaletteTokens } from './theme.util';

@Injectable({
    providedIn: 'root',
})
export class PiThemeService {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _config = inject(PI_THEME_CONFIG, { optional: true });

    private readonly _storageKey = this._config?.storageKey ?? DEFAULT_PI_THEME_STORAGE_KEY;
    private readonly _presetStorageKey =
        this._config?.presetStorageKey ?? DEFAULT_PI_THEME_PRESET_STORAGE_KEY;
    private readonly _densityStorageKey =
        this._config?.densityStorageKey ?? DEFAULT_PI_THEME_DENSITY_STORAGE_KEY;
    private readonly _defaultMode: PiThemeMode =
        this._config?.defaultMode ?? this._config?.defaultTheme ?? PI_THEME_MODE.SYSTEM;
    private readonly _defaultPreset: PiThemePreset =
        this._config?.preset ?? this._config?.defaultPreset ?? PI_THEME_PRESET.MODERN;
    private readonly _defaultDensity: PiThemeDensity =
        this._config?.density ?? PI_THEME_DENSITY.DEFAULT;

    private readonly _systemDark = signal(false);

    readonly mode = signal<PiThemeMode>(this._defaultMode);
    readonly preset = signal<PiThemePreset>(this._defaultPreset);
    readonly density = signal<PiThemeDensity>(this._defaultDensity);
    readonly primaryColor = signal<string | null>(
        this._normalizePrimaryColor(this._config?.primaryColor)
    );
    readonly radius = signal<number | null>(this._normalizeRadius(this._config?.radius));

    readonly resolvedTheme = computed<PiResolvedTheme>(() => {
        const current = this.mode();
        if (current === PI_THEME_MODE.SYSTEM) {
            return this._systemDark() ? PI_RESOLVED_THEME.DARK : PI_RESOLVED_THEME.LIGHT;
        }
        return current;
    });
    readonly isDark = computed(() => this.resolvedTheme() === PI_RESOLVED_THEME.DARK);

    constructor() {
        if (!isPlatformBrowser(this._platformId)) {
            this._applyDomTheme();
            return;
        }

        const win = this._document.defaultView;
        const mediaQuery =
            win && typeof win.matchMedia === 'function'
                ? win.matchMedia('(prefers-color-scheme: dark)')
                : null;

        this._systemDark.set(mediaQuery?.matches ?? false);
        this.mode.set(this._readStoredMode() ?? this._defaultMode);
        this.preset.set(this._readStoredPreset() ?? this._defaultPreset);
        this.density.set(this._readStoredDensity() ?? this._defaultDensity);
        this._applyDomTheme();

        const onMediaChange = (event: MediaQueryListEvent) => {
            this._systemDark.set(event.matches);
            this._applyDomTheme();
        };

        const onStorageChange = (event: StorageEvent) => {
            if (event.key === null || event.key === this._storageKey) {
                this.mode.set(this._readStoredMode() ?? this._defaultMode);
                this._applyDomTheme();
            }
            if (event.key === null || event.key === this._presetStorageKey) {
                this.preset.set(this._readStoredPreset() ?? this._defaultPreset);
                this._applyDomTheme();
            }
            if (event.key === null || event.key === this._densityStorageKey) {
                this.density.set(this._readStoredDensity() ?? this._defaultDensity);
                this._applyDomTheme();
            }
        };

        if (mediaQuery && typeof mediaQuery.addEventListener === 'function') {
            mediaQuery.addEventListener('change', onMediaChange);
        }
        win?.addEventListener('storage', onStorageChange);

        this._destroyRef.onDestroy(() => {
            if (mediaQuery && typeof mediaQuery.removeEventListener === 'function') {
                mediaQuery.removeEventListener('change', onMediaChange);
            }
            win?.removeEventListener('storage', onStorageChange);
        });
    }

    setTheme(mode: PiThemeMode): void {
        this.mode.set(mode);

        if (isPlatformBrowser(this._platformId)) {
            try {
                if (mode === this._defaultMode) {
                    localStorage.removeItem(this._storageKey);
                } else {
                    localStorage.setItem(this._storageKey, mode);
                }
            } catch {
                // Storage unavailable; apply in-memory override.
            }
        }

        this._applyDomTheme();
    }

    toggle(): void {
        const nextMode: PiThemeMode = this.isDark() ? PI_THEME_MODE.LIGHT : PI_THEME_MODE.DARK;
        this.setTheme(nextMode);
    }

    setPreset(preset: PiThemePreset): void {
        this.preset.set(preset);

        if (isPlatformBrowser(this._platformId)) {
            try {
                if (preset === this._defaultPreset) {
                    localStorage.removeItem(this._presetStorageKey);
                } else {
                    localStorage.setItem(this._presetStorageKey, preset);
                }
            } catch {
                // Storage unavailable; apply in-memory override.
            }
        }

        this._applyDomTheme();
    }

    cyclePreset(): void {
        this.setPreset(
            this.preset() === PI_THEME_PRESET.MODERN ? PI_THEME_PRESET.PIXEL : PI_THEME_PRESET.MODERN
        );
    }

    setDensity(density: PiThemeDensity): void {
        this.density.set(density);

        if (isPlatformBrowser(this._platformId)) {
            try {
                if (density === this._defaultDensity) {
                    localStorage.removeItem(this._densityStorageKey);
                } else {
                    localStorage.setItem(this._densityStorageKey, density);
                }
            } catch {
                // Storage unavailable; apply in-memory override.
            }
        }

        this._applyDomTheme();
    }

    setPrimaryColor(hex: string | null): void {
        this.primaryColor.set(this._normalizePrimaryColor(hex));
        this._applyDomTheme();
    }

    setRadius(radiusPx: number | null): void {
        this.radius.set(this._normalizeRadius(radiusPx));
        this._applyDomTheme();
    }

    updateTheme(update: IPiThemeUpdate): void {
        if (update.mode !== undefined) this.setTheme(update.mode);
        if (update.preset !== undefined) this.setPreset(update.preset);
        if (update.density !== undefined) this.setDensity(update.density);
        if (update.primaryColor !== undefined) this.setPrimaryColor(update.primaryColor);
        if (update.radius !== undefined) this.setRadius(update.radius);
    }

    resetCustomTokens(): void {
        this.primaryColor.set(null);
        this.radius.set(null);
        this.density.set('default');
        if (isPlatformBrowser(this._platformId)) {
            try {
                localStorage.removeItem(this._densityStorageKey);
            } catch {
                // Storage unavailable; apply in-memory reset.
            }
        }
        this._applyDomTheme();
    }

    private _normalizePrimaryColor(hex: string | null | undefined): string | null {
        if (!hex) return null;
        const trimmed = hex.trim();
        return trimmed.length > 0 ? trimmed : null;
    }

    private _normalizeRadius(radiusPx: number | null | undefined): number | null {
        return radiusPx !== null && radiusPx !== undefined && Number.isFinite(radiusPx)
            ? Math.max(0, Math.round(radiusPx))
            : null;
    }

    private _readStoredMode(): PiThemeMode | null {
        try {
            const stored = localStorage.getItem(this._storageKey);
            return isPiThemeMode(stored) ? stored : null;
        } catch {
            return null;
        }
    }

    private _readStoredPreset(): PiThemePreset | null {
        try {
            const stored = localStorage.getItem(this._presetStorageKey);
            return isPiThemePreset(stored) ? stored : null;
        } catch {
            return null;
        }
    }

    private _readStoredDensity(): PiThemeDensity | null {
        try {
            const stored = localStorage.getItem(this._densityStorageKey);
            return isPiThemeDensity(stored) ? stored : null;
        } catch {
            return null;
        }
    }

    private _applyDomTheme(): void {
        const root = this._document?.documentElement;
        if (!root) return;

        const isBrowser = isPlatformBrowser(this._platformId);
        const mode = this.mode();
        const resolved = this.resolvedTheme();
        const preset = this.preset();
        const density = this.density();

        if (!isBrowser && mode === PI_THEME_MODE.SYSTEM) {
            if (root.hasAttribute('data-theme')) {
                root.removeAttribute('data-theme');
            }
            if (root.style.colorScheme) {
                root.style.removeProperty('color-scheme');
            }
        } else {
            if (root.getAttribute('data-theme') !== resolved) {
                root.setAttribute('data-theme', resolved);
            }
            if (root.style.colorScheme !== resolved) {
                root.style.colorScheme = resolved;
            }
        }
        if (preset === PI_THEME_PRESET.MODERN) {
            if (root.hasAttribute('data-theme-preset')) {
                root.removeAttribute('data-theme-preset');
            }
        } else if (root.getAttribute('data-theme-preset') !== preset) {
            root.setAttribute('data-theme-preset', preset);
        }

        if (density === PI_THEME_DENSITY.DEFAULT) {
            if (root.hasAttribute('data-density')) {
                root.removeAttribute('data-density');
            }
            for (const key of PI_DENSITY_OVERRIDE_KEYS) {
                root.style.removeProperty(key);
            }
        } else {
            if (root.getAttribute('data-density') !== density) {
                root.setAttribute('data-density', density);
            }
            const tokens = PI_DENSITY_TOKEN_MAP[density];
            root.style.setProperty('--pi-spacing', tokens.spacing);
            root.style.setProperty('--pi-control-sm', tokens.controlSm);
            root.style.setProperty('--pi-control-md', tokens.controlMd);
            root.style.setProperty('--pi-control-lg', tokens.controlLg);
            root.style.setProperty('--pi-input-height', tokens.inputHeight);
        }

        const customPrimary = this.primaryColor();
        const palette = customPrimary ? computePrimaryPaletteTokens(customPrimary, resolved) : null;
        if (palette) {
            for (const [token, val] of Object.entries(palette)) {
                root.style.setProperty(token, val);
            }
        } else {
            for (const key of PI_PRIMARY_OVERRIDE_KEYS) {
                root.style.removeProperty(key);
            }
        }

        const customRadius = this.radius();
        if (customRadius !== null && preset !== PI_THEME_PRESET.PIXEL) {
            if (customRadius === 0) {
                root.style.setProperty('--pi-radius-sm', '0px');
                root.style.setProperty('--pi-radius-md', '0px');
                root.style.setProperty('--pi-radius-lg', '0px');
                root.style.setProperty('--pi-radius-xl', '0px');
            } else {
                root.style.setProperty('--pi-radius-sm', `${Math.max(0, customRadius - 2)}px`);
                root.style.setProperty('--pi-radius-md', `${customRadius}px`);
                root.style.setProperty('--pi-radius-lg', `${customRadius + 2}px`);
                root.style.setProperty('--pi-radius-xl', `${customRadius + 6}px`);
            }
        } else {
            for (const key of PI_RADIUS_OVERRIDE_KEYS) {
                root.style.removeProperty(key);
            }
        }

        const meta = this._document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
        const nextScheme = this.mode() === PI_THEME_MODE.SYSTEM ? 'light dark' : resolved;
        if (meta && meta.content !== nextScheme) {
            meta.content = nextScheme;
        }
    }
}

export function providePiTheme(config?: IPiThemeConfig): EnvironmentProviders {
    return makeEnvironmentProviders([
        ...(config ? [{ provide: PI_THEME_CONFIG, useValue: config }] : []),
        provideAppInitializer(() => {
            inject(PiThemeService);
        }),
    ]);
}
