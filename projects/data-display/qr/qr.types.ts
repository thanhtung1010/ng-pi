export type PI_QR_ERROR_LEVEL = 'L' | 'M' | 'Q' | 'H';
export type PI_QR_STATUS = 'active' | 'expired' | 'loading' | 'scanned';
export type PI_QR_DOWNLOAD_FORMAT = 'svg' | 'png';
export type PI_QR_MODE = 'numeric' | 'alphanumeric' | 'byte';

export interface IPiQrMatrix {
    readonly version: number;
    readonly errorLevel: PI_QR_ERROR_LEVEL;
    readonly mask: number;
    readonly mode: PI_QR_MODE;
    readonly size: number;
    readonly modules: readonly (readonly boolean[])[];
}
