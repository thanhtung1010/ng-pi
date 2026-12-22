import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { PI_FORM_PARENT } from './form.constant';

@Component({
    selector: 'pi-form',
    template: `
        <form class="pi-form" (submit)="onSubmit($event)" (reset)="onReset()">
            <ng-content />
        </form>
    `,
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: PI_FORM_PARENT,
            useExisting: PiForm,
        },
    ],
    host: {
        class: 'pi-form-host',
    },
})
export class PiForm {
    readonly layout = input<'vertical' | 'horizontal'>('vertical');
    readonly labelWidth = input<string>('140px');

    readonly submitted = output<void>();
    readonly resetForm = output<void>();

    protected onSubmit(event: Event): void {
        event.preventDefault();
        this.submitted.emit();
    }

    protected onReset(): void {
        this.resetForm.emit();
    }
}
