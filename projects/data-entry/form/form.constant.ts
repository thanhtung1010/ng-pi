import { InjectionToken, Signal } from '@angular/core';

export interface IPiFormParent {
    readonly layout: Signal<'vertical' | 'horizontal'>;
    readonly labelWidth: Signal<string>;
}

export const PI_FORM_PARENT = new InjectionToken<IPiFormParent>('PI_FORM_PARENT');
