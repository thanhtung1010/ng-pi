import { InjectionToken, Signal } from '@angular/core';

export interface IPiTabsParent {
    readonly resolvedActiveKey: Signal<string>;
    readonly panelEnterClass: Signal<string>;
}

export const PI_TABS_PARENT = new InjectionToken<IPiTabsParent>('PI_TABS_PARENT');
