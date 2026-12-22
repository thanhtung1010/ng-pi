import { PI_RESOLVED_THEME, PiResolvedTheme } from './theme.types';

interface IRgb {
    readonly r: number;
    readonly g: number;
    readonly b: number;
}

function clampByte(n: number): number {
    return Math.max(0, Math.min(255, Math.round(n)));
}

export function parseHexColor(hex: string): IRgb | null {
    const clean = hex.trim().replace(/^#/, '');
    if (clean.length === 3 && /^[0-9a-fA-F]{3}$/.test(clean)) {
        return {
            r: Number.parseInt(clean[0] + clean[0], 16),
            g: Number.parseInt(clean[1] + clean[1], 16),
            b: Number.parseInt(clean[2] + clean[2], 16),
        };
    }
    if (clean.length === 6 && /^[0-9a-fA-F]{6}$/.test(clean)) {
        return {
            r: Number.parseInt(clean.slice(0, 2), 16),
            g: Number.parseInt(clean.slice(2, 4), 16),
            b: Number.parseInt(clean.slice(4, 6), 16),
        };
    }
    return null;
}

function toHex({ r, g, b }: IRgb): string {
    const part = (v: number) => clampByte(v).toString(16).padStart(2, '0');
    return `#${part(r)}${part(g)}${part(b)}`;
}

function mixRgb(a: IRgb, b: IRgb, weight: number): IRgb {
    const w = Math.max(0, Math.min(1, weight));
    return {
        r: a.r * (1 - w) + b.r * w,
        g: a.g * (1 - w) + b.g * w,
        b: a.b * (1 - w) + b.b * w,
    };
}

const WHITE: IRgb = { r: 255, g: 255, b: 255 };
const BLACK: IRgb = { r: 15, g: 15, b: 20 };

function parseColorInput(input: string): IRgb | null {
    const hex = parseHexColor(input);
    if (hex) return hex;

    const rgbMatch = /^rgb\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*\)$/i.exec(input.trim());
    if (rgbMatch) {
        const r = Number.parseInt(rgbMatch[1], 10);
        const g = Number.parseInt(rgbMatch[2], 10);
        const b = Number.parseInt(rgbMatch[3], 10);
        if (r <= 255 && g <= 255 && b <= 255) {
            return { r, g, b };
        }
    }
    return null;
}

export function computePrimaryPaletteTokens(
    hex: string,
    resolvedTheme: PiResolvedTheme
): Readonly<Record<string, string>> | null {
    const base = parseColorInput(hex);
    if (!base) return null;

    if (resolvedTheme === PI_RESOLVED_THEME.DARK) {
        const primary = toHex(mixRgb(base, WHITE, 0.14));
        const hover = toHex(mixRgb(base, WHITE, 0.26));
        const active = toHex(mixRgb(base, BLACK, 0.1));
        const sweet = toHex(mixRgb(base, BLACK, 0.78));
        const sweetHover = toHex(mixRgb(base, BLACK, 0.7));
        const sweetPressed = toHex(mixRgb(base, BLACK, 0.6));
        const sweetBorder = toHex(mixRgb(base, BLACK, 0.52));
        const highlight = toHex(mixRgb(base, WHITE, 0.42));
        const onSweet = toHex(mixRgb(base, WHITE, 0.65));

        return {
            '--pi-primary': primary,
            '--pi-primary-hover': hover,
            '--pi-primary-active': active,
            '--pi-primary-subtle': sweet,
            '--pi-sweet': sweet,
            '--pi-sweet-hover': sweetHover,
            '--pi-sweet-pressed': sweetPressed,
            '--pi-sweet-border': sweetBorder,
            '--pi-bg-selected': sweet,
            '--pi-bg-pressed': sweetHover,
            '--pi-on-sweet': onSweet,
            '--pi-highlight': highlight,
            '--pi-border-hover': hover,
        };
    }

    const primary = toHex(base);
    const hover = toHex(mixRgb(base, BLACK, 0.14));
    const active = toHex(mixRgb(base, BLACK, 0.26));
    const sweet = toHex(mixRgb(base, WHITE, 0.9));
    const sweetHover = toHex(mixRgb(base, WHITE, 0.8));
    const sweetPressed = toHex(mixRgb(base, WHITE, 0.68));
    const borderHover = toHex(mixRgb(base, WHITE, 0.22));

    return {
        '--pi-primary': primary,
        '--pi-primary-hover': hover,
        '--pi-primary-active': active,
        '--pi-primary-subtle': sweet,
        '--pi-sweet': sweet,
        '--pi-sweet-hover': sweetHover,
        '--pi-sweet-pressed': sweetPressed,
        '--pi-sweet-border': sweetHover,
        '--pi-bg-selected': sweet,
        '--pi-bg-pressed': sweetHover,
        '--pi-on-sweet': primary,
        '--pi-highlight': primary,
        '--pi-border-hover': borderHover,
    };
}

export const PI_PRIMARY_OVERRIDE_KEYS: readonly string[] = [
    '--pi-primary',
    '--pi-primary-hover',
    '--pi-primary-active',
    '--pi-primary-subtle',
    '--pi-sweet',
    '--pi-sweet-hover',
    '--pi-sweet-pressed',
    '--pi-sweet-border',
    '--pi-bg-selected',
    '--pi-bg-pressed',
    '--pi-on-sweet',
    '--pi-highlight',
    '--pi-border-hover',
];

export const PI_RADIUS_OVERRIDE_KEYS: readonly string[] = [
    '--pi-radius-sm',
    '--pi-radius-md',
    '--pi-radius-lg',
    '--pi-radius-xl',
];

export const PI_DENSITY_OVERRIDE_KEYS: readonly string[] = [
    '--pi-spacing',
    '--pi-control-sm',
    '--pi-control-md',
    '--pi-control-lg',
    '--pi-input-height',
];
