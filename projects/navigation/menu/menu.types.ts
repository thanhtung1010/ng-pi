export type PI_MENU_MODE = 'vertical' | 'horizontal';

export interface IPiMenuItem {
    readonly key: string;
    readonly label: string;
    readonly icon?: string;
    readonly badge?: string;
    readonly href?: string;
    readonly routerLink?: string | readonly unknown[];
    readonly disabled?: boolean;
    readonly children?: readonly IPiMenuItem[];
}
