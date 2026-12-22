export const PI_THEME_MODE = {
    LIGHT: 'light',
    DARK: 'dark',
    SYSTEM: 'system',
} as const;
export type PiThemeMode = (typeof PI_THEME_MODE)[keyof typeof PI_THEME_MODE];
export const PI_THEME_MODES: ReadonlySet<string> = new Set(Object.values(PI_THEME_MODE));
export function isPiThemeMode(value: unknown): value is PiThemeMode {
    return typeof value === 'string' && PI_THEME_MODES.has(value);
}

export const PI_RESOLVED_THEME = {
    LIGHT: 'light',
    DARK: 'dark',
} as const;
export type PiResolvedTheme = (typeof PI_RESOLVED_THEME)[keyof typeof PI_RESOLVED_THEME];

export const PI_THEME_PRESET = {
    MODERN: 'modern',
    PIXEL: 'pixel',
} as const;
export type PiThemePreset = (typeof PI_THEME_PRESET)[keyof typeof PI_THEME_PRESET];
export const PI_THEME_PRESETS: ReadonlySet<string> = new Set(Object.values(PI_THEME_PRESET));
export function isPiThemePreset(value: unknown): value is PiThemePreset {
    return typeof value === 'string' && PI_THEME_PRESETS.has(value);
}

export const PI_THEME_DENSITY = {
    COMPACT: 'compact',
    DEFAULT: 'default',
    COMFORTABLE: 'comfortable',
} as const;
export type PiThemeDensity = (typeof PI_THEME_DENSITY)[keyof typeof PI_THEME_DENSITY];
export const PI_THEME_DENSITIES: ReadonlySet<string> = new Set(Object.values(PI_THEME_DENSITY));
export function isPiThemeDensity(value: unknown): value is PiThemeDensity {
    return typeof value === 'string' && PI_THEME_DENSITIES.has(value);
}

export interface IPiThemeConfig {
    readonly storageKey?: string;
    readonly presetStorageKey?: string;
    readonly densityStorageKey?: string;
    readonly defaultMode?: PiThemeMode;
    readonly defaultTheme?: PiThemeMode;
    readonly defaultPreset?: PiThemePreset;
    readonly preset?: PiThemePreset;
    readonly density?: PiThemeDensity;
    readonly primaryColor?: string;
    readonly radius?: number;
}

export interface IPiThemeUpdate {
    readonly mode?: PiThemeMode;
    readonly preset?: PiThemePreset;
    readonly density?: PiThemeDensity;
    readonly primaryColor?: string | null;
    readonly radius?: number | null;
}

export interface IPiDensityTokens {
    readonly spacing: string;
    readonly controlSm: string;
    readonly controlMd: string;
    readonly controlLg: string;
    readonly inputHeight: string;
}

export const PI_DENSITY_TOKEN_MAP: Readonly<Record<PiThemeDensity, IPiDensityTokens>> = {
    compact: {
        spacing: '3.5px',
        controlSm: '28px',
        controlMd: '32px',
        controlLg: '36px',
        inputHeight: '36px',
    },
    default: {
        spacing: '4px',
        controlSm: '32px',
        controlMd: '36px',
        controlLg: '40px',
        inputHeight: '40px',
    },
    comfortable: {
        spacing: '4.5px',
        controlSm: '36px',
        controlMd: '40px',
        controlLg: '44px',
        inputHeight: '44px',
    },
};
