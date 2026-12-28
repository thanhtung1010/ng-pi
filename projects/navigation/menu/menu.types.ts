import { PI_MENU_ITEM_TYPES, PI_MENU_MODES } from './menu.constant';

export type PiMenuMode = (typeof PI_MENU_MODES)[keyof typeof PI_MENU_MODES];
export type PI_MENU_MODE = PiMenuMode;

export type PiMenuItemType = (typeof PI_MENU_ITEM_TYPES)[keyof typeof PI_MENU_ITEM_TYPES];

export interface IPiMenuItem {
    readonly key: string;
    readonly label: string;
    readonly type?: PiMenuItemType;
    readonly icon?: string;
    readonly badge?: string;
    readonly href?: string;
    readonly routerLink?: string | readonly unknown[];
    readonly disabled?: boolean;
    readonly children?: readonly IPiMenuItem[];
}
