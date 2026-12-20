import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { PiOtpInput } from '@ng-pi/data-entry/otp-input';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-otp-input-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiOtpInput],
    templateUrl: './otp-input-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class OtpInputDemoPageComponent {
    protected readonly code = signal('314159');
    protected readonly pin = signal('');
    protected readonly lastCompleted = signal<string | null>(null);

    protected onComplete(val: string): void {
        this.lastCompleted.set(val);
    }

    protected readonly basicCode = `<pi-otp-input
    [(value)]="code"
    [length]="6"
    [separatorIndex]="3"
    (completed)="onComplete($event)"
/>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'string', defaultValue: "''", description: 'Concatenated OTP string (FormValueControl + CVA).' },
        { name: 'length', kind: 'input', type: 'number', defaultValue: '6', description: 'Number of character slots (1–12).' },
        { name: 'type', kind: 'input', type: "'numeric' | 'alphanumeric'", defaultValue: "'numeric'", description: 'Allowed character filter and inputmode.' },
        { name: 'mask', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Masks characters as password dots.' },
        { name: 'separatorIndex', kind: 'input', type: 'number | null', defaultValue: 'null', description: 'Optional visual dash separator after the Nth slot.' },
        { name: 'completed', kind: 'output', type: 'string', defaultValue: '—', description: 'Emitted when every slot is filled.' },
    ];
}
