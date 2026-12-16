import { InjectionToken, Signal, signal } from '@angular/core';

export const PI_DRAWER_DATA = new InjectionToken<unknown>('PI_DRAWER_DATA');

export type PI_DRAWER_PLACEMENT = 'left' | 'right';

export interface IPiDrawerConfig<D = unknown> {
    readonly title?: string;
    readonly placement?: PI_DRAWER_PLACEMENT;
    readonly width?: string;
    readonly closable?: boolean;
    readonly maskClosable?: boolean;
    readonly data?: D;
}

export class PiDrawerRef<R = unknown> {
    private readonly _closed = signal(false);
    private readonly _result = signal<R | undefined>(undefined);
    private _resolveClosed!: (result: R | undefined) => void;
    private readonly _onClose: (result?: R) => void;

    readonly closed: Signal<boolean> = this._closed.asReadonly();
    readonly result: Signal<R | undefined> = this._result.asReadonly();
    readonly afterClosed: Promise<R | undefined>;

    constructor(onClose: (result?: R) => void) {
        this._onClose = onClose;
        this.afterClosed = new Promise<R | undefined>((resolve) => {
            this._resolveClosed = resolve;
        });
    }

    close(result?: R): void {
        if (this._closed()) return;
        this._closed.set(true);
        this._result.set(result);
        this._onClose(result);
        this._resolveClosed(result);
    }
}
