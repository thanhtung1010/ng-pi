import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    ApplicationRef,
    EnvironmentInjector,
    Injectable,
    Injector,
    PLATFORM_ID,
    TemplateRef,
    Type,
    createComponent,
    inject,
} from '@angular/core';
import { PiDrawerHostComponent } from './drawer-host';
import { IPiDrawerConfig, PI_DRAWER_DATA, PiDrawerRef } from './drawer.types';

@Injectable({ providedIn: 'root' })
export class PiDrawerService {
    private readonly _appRef = inject(ApplicationRef);
    private readonly _envInjector = inject(EnvironmentInjector);
    private readonly _document = inject(DOCUMENT);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    open<T = unknown, D = unknown, R = unknown>(
        componentOrTemplate: Type<T> | TemplateRef<unknown>,
        config: IPiDrawerConfig<D> = {}
    ): PiDrawerRef<R> {
        let destroyed = false;
        let cleanup: () => void = () => undefined;

        const drawerRef = new PiDrawerRef<R>(() => {
            if (destroyed) return;
            destroyed = true;
            cleanup();
        });

        if (!this._isBrowser) {
            return drawerRef;
        }

        const contentInjector = Injector.create({
            providers: [
                { provide: PiDrawerRef, useValue: drawerRef },
                { provide: PI_DRAWER_DATA, useValue: config.data },
            ],
            parent: this._envInjector,
        });

        const hostRef = createComponent(PiDrawerHostComponent, {
            environmentInjector: this._envInjector,
            elementInjector: contentInjector,
        });

        hostRef.instance.configure(
            componentOrTemplate,
            config as IPiDrawerConfig<unknown>,
            drawerRef as PiDrawerRef<unknown>,
            contentInjector
        );

        this._appRef.attachView(hostRef.hostView);
        this._document.body.appendChild(hostRef.location.nativeElement);
        hostRef.changeDetectorRef.detectChanges();

        cleanup = () => {
            hostRef.instance.open.set(false);
            hostRef.changeDetectorRef.detectChanges();
            setTimeout(() => {
                this._appRef.detachView(hostRef.hostView);
                hostRef.destroy();
            }, 260);
        };

        return drawerRef;
    }
}
