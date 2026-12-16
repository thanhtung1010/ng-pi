import { NgComponentOutlet, NgTemplateOutlet } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    Injector,
    TemplateRef,
    Type,
    computed,
    signal,
} from '@angular/core';
import { PiModal } from './modal';
import { IPiModalConfig, PiModalRef } from './modal.types';

@Component({
    selector: 'pi-modal-host',
    imports: [PiModal, NgComponentOutlet, NgTemplateOutlet],
    templateUrl: './modal-host.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PiModalHostComponent {
    readonly open = signal(true);
    readonly title = signal('');
    readonly width = signal('480px');
    readonly centered = signal(true);
    readonly closable = signal(true);
    readonly maskClosable = signal(true);
    readonly danger = signal(false);
    readonly showFooter = signal(false);
    readonly okText = signal('Confirm');
    readonly cancelText = signal('Cancel');
    readonly confirmContent = signal('');
    readonly componentType = signal<Type<unknown> | null>(null);
    readonly templateRef = signal<TemplateRef<unknown> | null>(null);
    readonly contentInjector = signal<Injector | undefined>(undefined);
    readonly templateContext = computed(() => ({
        $implicit: this._data(),
        modalRef: this._modalRef,
    }));

    private readonly _data = signal<unknown>(undefined);
    private _modalRef: PiModalRef<unknown> | null = null;
    private _onOk: (() => void | boolean | Promise<void | boolean>) | undefined;
    private _isConfirm = false;
    private _confirming = false;

    configure(
        content: Type<unknown> | TemplateRef<unknown> | string,
        config: IPiModalConfig<unknown>,
        modalRef: PiModalRef<unknown>,
        injector: Injector,
        isConfirm: boolean
    ): void {
        this._modalRef = modalRef;
        this._onOk = config.onOk;
        this._isConfirm = isConfirm;
        this._data.set(config.data);
        this.contentInjector.set(injector);

        this.title.set(config.title ?? '');
        this.width.set(config.width ?? '480px');
        this.centered.set(config.centered ?? true);
        this.closable.set(config.closable ?? true);
        this.maskClosable.set(config.maskClosable ?? true);
        this.danger.set(config.danger ?? false);
        this.showFooter.set(config.showFooter ?? isConfirm);
        this.okText.set(config.okText ?? 'Confirm');
        this.cancelText.set(config.cancelText ?? 'Cancel');

        if (typeof content === 'string') {
            this.confirmContent.set(content);
            this.componentType.set(null);
            this.templateRef.set(null);
        } else if (content instanceof TemplateRef) {
            this.templateRef.set(content);
            this.componentType.set(null);
            this.confirmContent.set('');
        } else {
            this.componentType.set(content);
            this.templateRef.set(null);
            this.confirmContent.set('');
        }
    }

    protected async onConfirmed(): Promise<void> {
        if (this._confirming) return;
        this._confirming = true;
        try {
            if (this._onOk) {
                const outcome = await this._onOk();
                if (outcome === false) return;
            }
            this._modalRef?.close(this._isConfirm ? true : undefined);
        } finally {
            this._confirming = false;
        }
    }

    protected onCancelled(): void {
        this._modalRef?.close(this._isConfirm ? false : undefined);
    }
}
