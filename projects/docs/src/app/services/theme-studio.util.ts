import {
    PI_DENSITY_TOKEN_MAP,
    PI_THEME_DENSITY,
    PI_THEME_PRESET,
    PiResolvedTheme,
    PiThemeDensity,
    PiThemePreset,
    computePrimaryPaletteTokens,
} from '@ng-pi/base/theme';
import {
    CSS_INJECTION_PATTERN,
    SAFE_CSS_HEX_COLOR_PATTERN,
    SAFE_CSS_HSL_COLOR_PATTERN,
    SAFE_CSS_RGB_COLOR_PATTERN,
    THEME_STUDIO_MAX_RADIUS,
    THEME_STUDIO_MIN_RADIUS,
} from './theme-studio.constant';

export interface IThemeStudioSnippetInput {
    readonly resolvedTheme: PiResolvedTheme;
    readonly preset: PiThemePreset;
    readonly density: PiThemeDensity;
    readonly primaryColor: string | null;
    readonly surfaceColor: string | null;
    readonly canvasColor: string | null;
    readonly subtleColor: string | null;
    readonly radius: number | null;
}

export function sanitizeCssTokenValue(value: string | null | undefined): string | null {
    if (typeof value !== 'string') return null;
    const trimmed = value.trim();
    if (!trimmed || CSS_INJECTION_PATTERN.test(trimmed)) {
        return null;
    }
    return trimmed;
}

export function sanitizeCssColorValue(value: string | null | undefined): string | null {
    const safe = sanitizeCssTokenValue(value);
    if (!safe) return null;
    if (
        SAFE_CSS_HEX_COLOR_PATTERN.test(safe) ||
        SAFE_CSS_RGB_COLOR_PATTERN.test(safe) ||
        SAFE_CSS_HSL_COLOR_PATTERN.test(safe)
    ) {
        return safe;
    }
    return null;
}

export function sanitizeCssRadius(value: number | null | undefined): number | null {
    if (value === null || value === undefined || !Number.isFinite(value)) {
        return null;
    }
    return Math.min(
        THEME_STUDIO_MAX_RADIUS,
        Math.max(THEME_STUDIO_MIN_RADIUS, Math.round(value))
    );
}

export function buildThemeStudioCssSnippet(input: IThemeStudioSnippetInput): string {
    const lines: string[] = [];
    const selector =
        input.preset === PI_THEME_PRESET.PIXEL
            ? ':root[data-theme-preset="pixel"]'
            : input.resolvedTheme === 'dark'
              ? ':root[data-theme="dark"]'
              : ':root';

    const safePrimary = sanitizeCssColorValue(input.primaryColor);
    const safeSurface = sanitizeCssColorValue(input.surfaceColor);
    const safeCanvas = sanitizeCssColorValue(input.canvasColor);
    const safeSubtle = sanitizeCssColorValue(input.subtleColor);
    const safeRadius = sanitizeCssRadius(input.radius);

    lines.push(
        `/* @ng-pi Theme Studio — preset: ${input.preset}, density: ${input.density}, mode: ${input.resolvedTheme} */`
    );
    lines.push(`${selector} {`);

    if (safePrimary) {
        const palette = computePrimaryPaletteTokens(safePrimary, input.resolvedTheme);
        if (palette) {
            lines.push('    /* Primary Palette */');
            for (const [token, value] of Object.entries(palette)) {
                const safeVal = sanitizeCssTokenValue(value);
                if (safeVal) {
                    lines.push(`    ${token}: ${safeVal};`);
                }
            }
        }
    }

    if (safeSurface || safeCanvas || safeSubtle) {
        lines.push('    /* Surface & Canvas */');
        if (safeCanvas) lines.push(`    --pi-bg: ${safeCanvas};`);
        if (safeSurface) lines.push(`    --pi-surface: ${safeSurface};`);
        if (safeSubtle) lines.push(`    --pi-bg-subtle: ${safeSubtle};`);
    }

    if (input.density !== PI_THEME_DENSITY.DEFAULT) {
        const tokens = PI_DENSITY_TOKEN_MAP[input.density];
        lines.push(`    /* Density: ${input.density} */`);
        lines.push(`    --pi-spacing: ${tokens.spacing};`);
        lines.push(`    --pi-control-sm: ${tokens.controlSm};`);
        lines.push(`    --pi-control-md: ${tokens.controlMd};`);
        lines.push(`    --pi-control-lg: ${tokens.controlLg};`);
        lines.push(`    --pi-input-height: ${tokens.inputHeight};`);
    }

    if (input.preset === PI_THEME_PRESET.PIXEL) {
        lines.push('    /* Pixel Preset Radius */');
        lines.push('    --pi-radius-sm: 0px;');
        lines.push('    --pi-radius-md: 0px;');
        lines.push('    --pi-radius-lg: 0px;');
        lines.push('    --pi-radius-xl: 0px;');
    } else if (safeRadius !== null) {
        const r = safeRadius;
        lines.push('    /* Border Radius */');
        if (r === 0) {
            lines.push('    --pi-radius-sm: 0px;');
            lines.push('    --pi-radius-md: 0px;');
            lines.push('    --pi-radius-lg: 0px;');
            lines.push('    --pi-radius-xl: 0px;');
        } else {
            lines.push(`    --pi-radius-sm: ${Math.max(0, r - 2)}px;`);
            lines.push(`    --pi-radius-md: ${r}px;`);
            lines.push(`    --pi-radius-lg: ${r + 2}px;`);
            lines.push(`    --pi-radius-xl: ${r + 6}px;`);
        }
    }

    if (lines.length === 2) {
        const defaultPrimary = input.resolvedTheme === 'dark' ? '#7c3aed' : '#6622cc';
        const defaultSurface = input.resolvedTheme === 'dark' ? '#141418' : '#ffffff';
        lines.push('    /* Using default @ng-pi/base semantic tokens */');
        lines.push(`    --pi-primary: ${defaultPrimary};`);
        lines.push(`    --pi-surface: ${defaultSurface};`);
        lines.push('    --pi-radius-md: 8px;');
    }

    lines.push('}');
    return lines.join('\n');
}
