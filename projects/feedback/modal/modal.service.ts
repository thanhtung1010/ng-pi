import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    ApplicationRef,
    ComponentRef,
    DestroyRef,
    EnvironmentInjector,
    Injectable,
    Injector,
    PLATFORM_ID,
    TemplateRef,
    Type,
    createComponent,
    inject,
} from '@angular/core';
import { PiModalHostComponent } from './modal-host';
import {
    IPiModalConfig,
    IPiModalConfirmConfig,
    PI_MODAL_DATA,
    PiModalRef,
} from './modal.types';

@Injectable({ providedIn: 'root' })
export class PiModalService {
    private readonly _appRef = inject(ApplicationRef);
    private readonly _envInjector = inject(EnvironmentInjector);
    private readonly _document = inject(DOCUMENT);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));
    private readonly _activeHosts = new Set<ComponentRef<PiModalHostComponent>>();
    private readonly _closeTimers = new Set<ReturnType<typeof setTimeout>>();

    constructor() {
        this._destroyRef.onDestroy(() => {
            for (const timer of this._closeTimers) {
                clearTimeout(timer);
            }
            this._closeTimers.clear();
            for (const hostRef of this._activeHosts) {
                this._appRef.detachView(hostRef.hostView);
                hostRef.destroy();
            }
            this._activeHosts.clear();
        });
    }

    open<T = unknown, D = unknown, R = unknown>(
        componentOrTemplate: Type<T> | TemplateRef<unknown>,
        config: IPiModalConfig<D> = {}
    ): PiModalRef<R> {
        return this._openInternal<D, R>(componentOrTemplate, config, false);
    }

    confirm(config: IPiModalConfirmConfig): PiModalRef<boolean> {
        return this._openInternal<undefined, boolean>(
            config.content ?? '',
            {
                title: config.title,
                danger: config.danger,
                okText: config.okText,
                cancelText: config.cancelText,
                width: config.width,
                maskClosable: config.maskClosable,
                showFooter: true,
                onOk: config.onOk,
            },
            true
        );
    }

    private _openInternal<D, R>(
        content: Type<unknown> | TemplateRef<unknown> | string,
        config: IPiModalConfig<D>,
        isConfirm: boolean
    ): PiModalRef<R> {
        let destroyed = false;
        let cleanup: () => void = () => undefined;

        const modalRef = new PiModalRef<R>(() => {
            if (destroyed) return;
            destroyed = true;
            cleanup();
        });

        if (!this._isBrowser) {
            return modalRef;
        }

        const contentInjector = Injector.create({
            providers: [
                { provide: PiModalRef, useValue: modalRef },
                { provide: PI_MODAL_DATA, useValue: config.data },
            ],
            parent: this._envInjector,
        });

        const hostRef = createComponent(PiModalHostComponent, {
            environmentInjector: this._envInjector,
            elementInjector: contentInjector,
        });

        hostRef.instance.configure(
            content,
            config as IPiModalConfig<unknown>,
            modalRef as PiModalRef<unknown>,
            contentInjector,
            isConfirm
        );

        this._activeHosts.add(hostRef);
        this._appRef.attachView(hostRef.hostView);
        this._document.body.appendChild(hostRef.location.nativeElement);
        hostRef.changeDetectorRef.detectChanges();

        cleanup = () => {
            hostRef.instance.open.set(false);
            hostRef.changeDetectorRef.detectChanges();
            const timer = setTimeout(() => {
                this._closeTimers.delete(timer);
                if (this._activeHosts.delete(hostRef)) {
                    this._appRef.detachView(hostRef.hostView);
                    hostRef.destroy();
                }
            }, 220);
            this._closeTimers.add(timer);
        };

        return modalRef;
    }
}
