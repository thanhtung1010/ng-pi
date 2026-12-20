export type PiThemeMode = 'light' | 'dark' | 'system';
export type PiResolvedTheme = 'light' | 'dark';
export type PiThemePreset = 'modern' | 'pixel';
export type PiThemeDensity = 'compact' | 'default' | 'comfortable';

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
