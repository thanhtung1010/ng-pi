import {
    PI_DENSITY_TOKEN_MAP,
    PI_THEME_DENSITY,
    PI_THEME_PRESET,
    PiResolvedTheme,
    PiThemeDensity,
    PiThemePreset,
    computePrimaryPaletteTokens,
} from '@ng-pi/base/theme';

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

export function buildThemeStudioCssSnippet(input: IThemeStudioSnippetInput): string {
    const lines: string[] = [];
    const selector =
        input.preset === PI_THEME_PRESET.PIXEL
            ? ':root[data-theme-preset="pixel"]'
            : input.resolvedTheme === 'dark'
              ? ':root[data-theme="dark"]'
              : ':root';

    lines.push(`/* @ng-pi Theme Studio — preset: ${input.preset}, density: ${input.density}, mode: ${input.resolvedTheme} */`);
    lines.push(`${selector} {`);

    if (input.primaryColor) {
        const palette = computePrimaryPaletteTokens(input.primaryColor, input.resolvedTheme);
        if (palette) {
            lines.push('    /* Primary Palette */');
            for (const [token, value] of Object.entries(palette)) {
                lines.push(`    ${token}: ${value};`);
            }
        }
    }

    if (input.surfaceColor || input.canvasColor || input.subtleColor) {
        lines.push('    /* Surface & Canvas */');
        if (input.canvasColor) lines.push(`    --pi-bg: ${input.canvasColor};`);
        if (input.surfaceColor) lines.push(`    --pi-surface: ${input.surfaceColor};`);
        if (input.subtleColor) lines.push(`    --pi-bg-subtle: ${input.subtleColor};`);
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
    } else if (input.radius !== null) {
        const r = input.radius;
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
        lines.push('    /* Using default @ng-pi/base semantic tokens */');
        lines.push('    --pi-primary: #6622cc;');
        lines.push('    --pi-surface: #ffffff;');
        lines.push('    --pi-radius-md: 8px;');
    }

    lines.push('}');
    return lines.join('\n');
}
