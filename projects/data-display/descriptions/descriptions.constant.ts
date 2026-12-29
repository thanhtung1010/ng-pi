export const DEFAULT_DESCRIPTIONS_COLUMNS = 2;
export const MIN_DESCRIPTIONS_COLUMNS = 1;
export const MAX_DESCRIPTIONS_COLUMNS = 6;

export const PI_DESCRIPTIONS_SIZE = {
    SM: 'sm',
    MD: 'md',
    LG: 'lg',
} as const;

export const PI_DESCRIPTIONS_SIZE_SET: ReadonlySet<string> = new Set(
    Object.values(PI_DESCRIPTIONS_SIZE)
);
