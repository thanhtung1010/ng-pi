import { InjectionToken } from '@angular/core';
import { IPiThemeConfig } from './theme.types';

export const PI_THEME_CONFIG = new InjectionToken<IPiThemeConfig>('PI_THEME_CONFIG');

export interface IRgb {
    readonly r: number;
    readonly g: number;
    readonly b: number;
}

export const THEME_RGB_WHITE: IRgb = { r: 255, g: 255, b: 255 };
export const THEME_RGB_BLACK: IRgb = { r: 15, g: 15, b: 20 };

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
