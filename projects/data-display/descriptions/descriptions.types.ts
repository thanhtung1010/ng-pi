import { PI_DESCRIPTIONS_SIZE, PI_DESCRIPTIONS_SIZE_SET } from './descriptions.constant';

export type PI_DESCRIPTIONS_ICON_POSITION = 'prefix' | 'suffix';

export interface IPiDescriptionItem {
    readonly label: string;
    readonly value: string;
    readonly span?: number;
    readonly icon?: string;
    readonly iconPosition?: PI_DESCRIPTIONS_ICON_POSITION;
}

export type PI_DESCRIPTIONS_LAYOUT = 'horizontal' | 'vertical';

export interface IPiDescriptionsResponsiveColumn {
    readonly xs?: number;
    readonly sm?: number;
    readonly md?: number;
    readonly lg?: number;
    readonly xl?: number;
}

export type PI_DESCRIPTIONS_COLUMN = 1 | 2 | 3 | 4 | IPiDescriptionsResponsiveColumn;
export type PiDescriptionsColumn = number | IPiDescriptionsResponsiveColumn;

export type PiDescriptionsSize = (typeof PI_DESCRIPTIONS_SIZE)[keyof typeof PI_DESCRIPTIONS_SIZE];

export function isPiDescriptionsSize(value: unknown): value is PiDescriptionsSize {
    return typeof value === 'string' && PI_DESCRIPTIONS_SIZE_SET.has(value);
}

export interface IPiResolvedDescriptionsColumns {
    readonly xs: number;
    readonly sm: number;
    readonly md: number;
    readonly lg: number;
    readonly xl: number;
}
