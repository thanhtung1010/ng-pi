export const PI_QR_ERROR_LEVEL = {
    L: 'L',
    M: 'M',
    Q: 'Q',
    H: 'H',
} as const;
export type PI_QR_ERROR_LEVEL = (typeof PI_QR_ERROR_LEVEL)[keyof typeof PI_QR_ERROR_LEVEL];

export const PI_QR_STATUS = {
    ACTIVE: 'active',
    EXPIRED: 'expired',
    LOADING: 'loading',
    SCANNED: 'scanned',
} as const;
export type PI_QR_STATUS = (typeof PI_QR_STATUS)[keyof typeof PI_QR_STATUS];
export const PI_QR_STATUSES: ReadonlySet<string> = new Set(Object.values(PI_QR_STATUS));
export function isPiQrStatus(value: unknown): value is PI_QR_STATUS {
    return typeof value === 'string' && PI_QR_STATUSES.has(value);
}

export const PI_QR_DOWNLOAD_FORMAT = {
    SVG: 'svg',
    PNG: 'png',
} as const;
export type PI_QR_DOWNLOAD_FORMAT =
    (typeof PI_QR_DOWNLOAD_FORMAT)[keyof typeof PI_QR_DOWNLOAD_FORMAT];

export const PI_QR_MODE = {
    NUMERIC: 'numeric',
    ALPHANUMERIC: 'alphanumeric',
    BYTE: 'byte',
} as const;
export type PI_QR_MODE = (typeof PI_QR_MODE)[keyof typeof PI_QR_MODE];

export interface IPiQrMatrix {
    readonly version: number;
    readonly errorLevel: PI_QR_ERROR_LEVEL;
    readonly mask: number;
    readonly mode: PI_QR_MODE;
    readonly size: number;
    readonly modules: readonly (readonly boolean[])[];
}
