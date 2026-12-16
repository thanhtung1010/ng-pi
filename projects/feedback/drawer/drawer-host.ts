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
import { PiDrawer } from './drawer';
import { IPiDrawerConfig, PI_DRAWER_PLACEMENT, PiDrawerRef } from './drawer.types';

@Component({
    selector: 'pi-drawer-host',
    imports: [PiDrawer, NgComponentOutlet, NgTemplateOutlet],
    templateUrl: './drawer-host.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PiDrawerHostComponent {
    readonly open = signal(true);
    readonly title = signal('');
    readonly placement = signal<PI_DRAWER_PLACEMENT>('right');
    readonly width = signal('400px');
    readonly closable = signal(true);
    readonly maskClosable = signal(true);
    readonly componentType = signal<Type<unknown> | null>(null);
    readonly templateRef = signal<TemplateRef<unknown> | null>(null);
    readonly contentInjector = signal<Injector | undefined>(undefined);
    readonly templateContext = computed(() => ({
        $implicit: this._data(),
        drawerRef: this._drawerRef,
    }));

    private readonly _data = signal<unknown>(undefined);
    private _drawerRef: PiDrawerRef<unknown> | null = null;

    configure(
        content: Type<unknown> | TemplateRef<unknown>,
        config: IPiDrawerConfig<unknown>,
        drawerRef: PiDrawerRef<unknown>,
        injector: Injector
    ): void {
        this._drawerRef = drawerRef;
        this._data.set(config.data);
        this.contentInjector.set(injector);

        this.title.set(config.title ?? '');
        this.placement.set(config.placement ?? 'right');
        this.width.set(config.width ?? '400px');
        this.closable.set(config.closable ?? true);
        this.maskClosable.set(config.maskClosable ?? true);

        if (content instanceof TemplateRef) {
            this.templateRef.set(content);
            this.componentType.set(null);
        } else {
            this.componentType.set(content);
            this.templateRef.set(null);
        }
    }

    protected onClosed(): void {
        this._drawerRef?.close(undefined);
    }
}
