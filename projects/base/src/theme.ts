import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    DestroyRef,
    type EnvironmentProviders,
    Injectable,
    InjectionToken,
    PLATFORM_ID,
    computed,
    inject,
    makeEnvironmentProviders,
    provideAppInitializer,
    signal,
} from '@angular/core';

export type PiThemeMode = 'light' | 'dark' | 'system';
export type PiResolvedTheme = 'light' | 'dark';
export type PiThemePreset = 'default' | 'pixel';

export interface IPiThemeConfig {
    readonly storageKey?: string;
    readonly presetStorageKey?: string;
    readonly defaultMode?: PiThemeMode;
    readonly defaultTheme?: PiThemeMode;
    readonly defaultPreset?: PiThemePreset;
}

const DEFAULT_STORAGE_KEY = 'pi-theme';
const DEFAULT_PRESET_STORAGE_KEY = 'pi-theme-preset';

export const PI_THEME_CONFIG = new InjectionToken<IPiThemeConfig>('PI_THEME_CONFIG');

@Injectable({
    providedIn: 'root',
})
export class PiThemeService {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _config = inject(PI_THEME_CONFIG, { optional: true });

    private readonly _storageKey = this._config?.storageKey ?? DEFAULT_STORAGE_KEY;
    private readonly _presetStorageKey =
        this._config?.presetStorageKey ?? DEFAULT_PRESET_STORAGE_KEY;
    private readonly _defaultMode: PiThemeMode =
        this._config?.defaultMode ?? this._config?.defaultTheme ?? 'system';
    private readonly _defaultPreset: PiThemePreset = this._config?.defaultPreset ?? 'default';
    private readonly _systemDark = signal(false);

    readonly mode = signal<PiThemeMode>(this._defaultMode);
    readonly preset = signal<PiThemePreset>(this._defaultPreset);
    readonly resolvedTheme = computed<PiResolvedTheme>(() => {
        const current = this.mode();
        if (current === 'system') {
            return this._systemDark() ? 'dark' : 'light';
        }
        return current;
    });
    readonly isDark = computed(() => this.resolvedTheme() === 'dark');

    constructor() {
        if (!isPlatformBrowser(this._platformId)) {
            return;
        }

        const mediaQuery =
            typeof window.matchMedia === 'function'
                ? window.matchMedia('(prefers-color-scheme: dark)')
                : null;

        this._systemDark.set(mediaQuery?.matches ?? false);
        this.mode.set(this._readStoredMode() ?? this._defaultMode);
        this.preset.set(this._readStoredPreset() ?? this._defaultPreset);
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
        };

        mediaQuery?.addEventListener('change', onMediaChange);
        window.addEventListener('storage', onStorageChange);

        this._destroyRef.onDestroy(() => {
            mediaQuery?.removeEventListener('change', onMediaChange);
            window.removeEventListener('storage', onStorageChange);
        });
    }

    setTheme(mode: PiThemeMode): void {
        this.mode.set(mode);

        if (!isPlatformBrowser(this._platformId)) {
            return;
        }

        try {
            if (mode === 'system') {
                localStorage.removeItem(this._storageKey);
            } else {
                localStorage.setItem(this._storageKey, mode);
            }
        } catch {
            // Storage unavailable; apply in-memory override.
        }

        this._applyDomTheme();
    }

    toggle(): void {
        const nextMode: PiThemeMode = this.isDark() ? 'light' : 'dark';
        this.setTheme(nextMode);
    }

    setPreset(preset: PiThemePreset): void {
        this.preset.set(preset);

        if (!isPlatformBrowser(this._platformId)) {
            return;
        }

        try {
            if (preset === 'default') {
                localStorage.removeItem(this._presetStorageKey);
            } else {
                localStorage.setItem(this._presetStorageKey, preset);
            }
        } catch {
            // Storage unavailable; apply in-memory override.
        }

        this._applyDomTheme();
    }

    cyclePreset(): void {
        this.setPreset(this.preset() === 'default' ? 'pixel' : 'default');
    }

    private _readStoredMode(): PiThemeMode | null {
        try {
            const stored = localStorage.getItem(this._storageKey);
            if (stored === 'light' || stored === 'dark' || stored === 'system') {
                return stored;
            }
            return null;
        } catch {
            return null;
        }
    }

    private _readStoredPreset(): PiThemePreset | null {
        try {
            const stored = localStorage.getItem(this._presetStorageKey);
            if (stored === 'default' || stored === 'pixel') {
                return stored;
            }
            return null;
        } catch {
            return null;
        }
    }

    private _applyDomTheme(): void {
        const resolved = this.resolvedTheme();
        const preset = this.preset();
        const root = this._document.documentElement;
        root.setAttribute('data-theme', resolved);
        if (preset === 'default') {
            root.removeAttribute('data-theme-preset');
        } else {
            root.setAttribute('data-theme-preset', preset);
        }

        const meta = this._document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
        if (meta) {
            meta.content = this.mode() === 'system' ? 'light dark' : resolved;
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
