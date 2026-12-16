import { InjectionToken, Signal, signal } from '@angular/core';

export const PI_MODAL_DATA = new InjectionToken<unknown>('PI_MODAL_DATA');

export interface IPiModalConfig<D = unknown> {
    readonly title?: string;
    readonly width?: string;
    readonly centered?: boolean;
    readonly closable?: boolean;
    readonly maskClosable?: boolean;
    readonly danger?: boolean;
    readonly showFooter?: boolean;
    readonly okText?: string;
    readonly cancelText?: string;
    readonly data?: D;
    readonly onOk?: () => void | boolean | Promise<void | boolean>;
}

export interface IPiModalConfirmConfig {
    readonly title: string;
    readonly content?: string;
    readonly danger?: boolean;
    readonly okText?: string;
    readonly cancelText?: string;
    readonly width?: string;
    readonly maskClosable?: boolean;
    readonly onOk?: () => void | boolean | Promise<void | boolean>;
}

export class PiModalRef<R = unknown> {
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
