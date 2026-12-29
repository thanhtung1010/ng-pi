import { PI_THEME_DENSITY, PI_THEME_MODE, PI_THEME_PRESET } from '@ng-pi/base/theme';

export interface IThemeColorSwatch {
    readonly name: string;
    readonly hex: string;
}

export interface IThemeSurfacePreset {
    readonly id: string;
    readonly name: string;
    readonly lightSurface: string;
    readonly lightBg: string;
    readonly lightSubtle: string;
    readonly darkSurface: string;
    readonly darkBg: string;
    readonly darkSubtle: string;
}

export const THEME_STUDIO_DEFAULT_PRIMARY = '#6622cc';
export const THEME_STUDIO_DEFAULT_RADIUS = 8;
export const THEME_STUDIO_MIN_RADIUS = 0;
export const THEME_STUDIO_MAX_RADIUS = 24;

export const CSS_INJECTION_PATTERN = /[;{}\r\n\0]|\/\*|\*\/|url\s*\(|expression\s*\(|@import|javascript:/i;
export const SAFE_CSS_HEX_COLOR_PATTERN = /^#(?:[0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
export const SAFE_CSS_RGB_COLOR_PATTERN =
    /^rgba?\(\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i;
export const SAFE_CSS_HSL_COLOR_PATTERN =
    /^hsla?\(\s*\d{1,3}\s*,\s*\d{1,3}%\s*,\s*\d{1,3}%(?:\s*,\s*(?:0|1|0?\.\d+))?\s*\)$/i;

export const THEME_STUDIO_PRIMARY_SWATCHES: readonly IThemeColorSwatch[] = [
    { name: 'Pi Purple', hex: '#6622cc' },
    { name: 'Indigo', hex: '#4f46e5' },
    { name: 'Ocean Blue', hex: '#2563eb' },
    { name: 'Emerald', hex: '#047857' },
    { name: 'Rose', hex: '#e11d48' },
    { name: 'Amber', hex: '#b45309' },
];

export const THEME_STUDIO_SURFACE_PRESETS: readonly IThemeSurfacePreset[] = [
    {
        id: 'default',
        name: 'Default',
        lightSurface: '#ffffff',
        lightBg: '#f8f9fa',
        lightSubtle: '#f3f4f6',
        darkSurface: '#141418',
        darkBg: '#09090b',
        darkSubtle: '#18181d',
    },
    {
        id: 'warm',
        name: 'Warm Paper',
        lightSurface: '#fffdf9',
        lightBg: '#f7f4ee',
        lightSubtle: '#efeae0',
        darkSurface: '#191714',
        darkBg: '#100f0d',
        darkSubtle: '#221f1a',
    },
    {
        id: 'slate',
        name: 'Cool Slate',
        lightSurface: '#ffffff',
        lightBg: '#f1f5f9',
        lightSubtle: '#e2e8f0',
        darkSurface: '#0f172a',
        darkBg: '#020617',
        darkSubtle: '#1e293b',
    },
    {
        id: 'sage',
        name: 'Soft Sage',
        lightSurface: '#fcfefd',
        lightBg: '#f1f7f4',
        lightSubtle: '#e3efe9',
        darkSurface: '#0f1b17',
        darkBg: '#07100d',
        darkSubtle: '#162822',
    },
];

export const THEME_STUDIO_SURFACE_KEYS: readonly string[] = [
    '--pi-surface',
    '--pi-bg',
    '--pi-bg-subtle',
];

export const THEME_STUDIO_MODE_OPTIONS = [
    { value: PI_THEME_MODE.LIGHT, label: 'Light', icon: 'sun' },
    { value: PI_THEME_MODE.DARK, label: 'Dark', icon: 'moon' },
    { value: PI_THEME_MODE.SYSTEM, label: 'System', icon: 'monitor' },
] as const;

export const THEME_STUDIO_PRESET_OPTIONS = [
    { value: PI_THEME_PRESET.MODERN, label: 'Modern' },
    { value: PI_THEME_PRESET.PIXEL, label: 'Pixel' },
] as const;

export const THEME_STUDIO_DENSITY_OPTIONS = [
    { value: PI_THEME_DENSITY.COMPACT, label: 'Compact' },
    { value: PI_THEME_DENSITY.DEFAULT, label: 'Default' },
    { value: PI_THEME_DENSITY.COMFORTABLE, label: 'Comfortable' },
] as const;
