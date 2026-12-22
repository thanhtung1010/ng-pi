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
    protected readonly alphanumericCode = signal('A7B9');
    protected readonly lastCompleted = signal<string | null>(null);

    protected onComplete(val: string): void {
        this.lastCompleted.set(val);
    }

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { PiOtpInput } from '@ng-pi/data-entry/otp-input';

@Component({
    selector: 'app-otp-basic',
    imports: [PiOtpInput],
    template: \`
        <pi-otp-input
            [(value)]="code"
            [length]="6"
            [separatorIndex]="3"
            (completed)="onComplete($event)"
        />
        <pi-otp-input [(value)]="pin" [length]="4" mask />
        <pi-otp-input [(value)]="alphanumericCode" [length]="4" type="alphanumeric" />
    \`,
})
export class OtpBasicComponent {
    readonly code = signal('314159');
    readonly pin = signal('');
    readonly alphanumericCode = signal('A7B9');
    readonly lastCompleted = signal<string | null>(null);

    onComplete(val: string): void {
        this.lastCompleted.set(val);
    }
}`;

    protected readonly statesCode = `import { Component } from '@angular/core';
import { PiOtpInput } from '@ng-pi/data-entry/otp-input';

@Component({
    selector: 'app-otp-states',
    imports: [PiOtpInput],
    template: \`
        <pi-otp-input [length]="4" size="sm" value="1234" />
        <pi-otp-input [length]="4" size="md" value="1234" />
        <pi-otp-input [length]="4" size="lg" value="1234" />
        <pi-otp-input [length]="4" value="1234" disabled />
        <pi-otp-input [length]="4" value="1234" readonly />
        <pi-otp-input [length]="4" value="12" status="error" />
        <pi-otp-input [length]="4" value="12" status="warning" />
    \`,
})
export class OtpStatesComponent {}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'string', defaultValue: "''", description: 'Concatenated OTP string (FormValueControl + CVA).' },
        { name: 'length', kind: 'input', type: 'number', defaultValue: '6', description: 'Number of character slots (1–12).' },
        { name: 'type', kind: 'input', type: "'numeric' | 'alphanumeric'", defaultValue: "'numeric'", description: 'Allowed character filter and inputmode.' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Slot dimension on the 4px control scale (32 / 36 / 40px).' },
        { name: 'status', kind: 'input', type: "'default' | 'error' | 'warning'", defaultValue: "'default'", description: 'Visual validation status.' },
        { name: 'mask', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Masks characters as password dots.' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disables all character slots.' },
        { name: 'readonly', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Prevents editing while keeping keyboard navigation enabled.' },
        { name: 'invalid', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Marks the control invalid (synced with Signal Forms).' },
        { name: 'separatorIndex', kind: 'input', type: 'number | null', defaultValue: 'null', description: 'Optional visual dash separator after the Nth slot.' },
        { name: 'ariaLabel', kind: 'input', type: 'string', defaultValue: "'Verification code'", description: 'Accessible label prefix for the OTP group and slots.' },
        { name: 'completed', kind: 'output', type: 'string', defaultValue: '—', description: 'Emitted when every slot is filled.' },
        { name: 'touch', kind: 'output', type: 'void', defaultValue: '—', description: 'Emitted when focus leaves the OTP slot group (Signal Forms contract).' },
    ];
}
