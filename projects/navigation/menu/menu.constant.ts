export const PI_MENU_MODES = {
    VERTICAL: 'vertical',
    HORIZONTAL: 'horizontal',
    INLINE: 'inline',
} as const;

export const PI_MENU_ITEM_TYPES = {
    ITEM: 'item',
    GROUP: 'group',
    DIVIDER: 'divider',
} as const;

const PI_MENU_MODE_SET = new Set<string>(Object.values(PI_MENU_MODES));
const PI_MENU_ITEM_TYPE_SET = new Set<string>(Object.values(PI_MENU_ITEM_TYPES));

export function isPiMenuMode(
    value: unknown
): value is (typeof PI_MENU_MODES)[keyof typeof PI_MENU_MODES] {
    return typeof value === 'string' && PI_MENU_MODE_SET.has(value);
}

export function isPiMenuItemType(
    value: unknown
): value is (typeof PI_MENU_ITEM_TYPES)[keyof typeof PI_MENU_ITEM_TYPES] {
    return typeof value === 'string' && PI_MENU_ITEM_TYPE_SET.has(value);
}
