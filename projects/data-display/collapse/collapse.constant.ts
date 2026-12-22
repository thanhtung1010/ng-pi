import { InjectionToken, Signal } from '@angular/core';

export interface IPiCollapseParent {
    readonly activeKeys: Signal<readonly string[]>;
    readonly ghost: Signal<boolean>;
    readonly animated: Signal<boolean>;
    togglePanel(key: string): void;
    setPanelOpen(key: string, open: boolean): void;
}

export const PI_COLLAPSE_PARENT = new InjectionToken<IPiCollapseParent>('PI_COLLAPSE_PARENT');
