import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { PiRadio, PiRadioGroup } from '@ng-pi/data-entry/radio';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-radio-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiRadio, PiRadioGroup, PiSwitch, ReactiveFormsModule],
    templateUrl: './radio-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RadioDemoPageComponent {
    protected readonly planValue = signal<string | number | null>('pro');
    protected readonly notifyValue = signal<string | number | null>('all');
    protected readonly cadenceValue = signal<string | number | null>('weekly');
    protected readonly themeChoice = signal<string | number | null>('dark');
    protected readonly buttonAnimated = signal(true);

    protected readonly reactiveControl = new FormControl<string | null>('pro');
    protected readonly reactiveValue = toSignal(this.reactiveControl.valueChanges, {
        initialValue: this.reactiveControl.value,
    });

    protected readonly groupCode = `import { Component, signal } from '@angular/core';
import { PiRadio, PiRadioGroup } from '@ng-pi/data-entry/radio';

@Component({
    selector: 'app-radio-group-example',
    standalone: true,
    imports: [PiRadioGroup, PiRadio],
    template: \`
        <pi-radio-group [(value)]="planValue">
            <pi-radio value="starter">Starter</pi-radio>
            <pi-radio value="pro">Pro</pi-radio>
            <pi-radio value="enterprise">Enterprise</pi-radio>
        </pi-radio-group>
    \`,
})
export class RadioGroupExampleComponent {
    protected readonly planValue = signal<string | number | null>('pro');
}`;

    protected readonly buttonCode = `import { Component, signal } from '@angular/core';
import { PiRadio, PiRadioGroup } from '@ng-pi/data-entry/radio';

@Component({
    selector: 'app-radio-button-example',
    standalone: true,
    imports: [PiRadioGroup, PiRadio],
    template: \`
        <pi-radio-group optionType="button" buttonStyle="solid" [(value)]="cadenceValue">
            <pi-radio value="daily">Daily</pi-radio>
            <pi-radio value="weekly">Weekly</pi-radio>
            <pi-radio value="monthly">Monthly</pi-radio>
        </pi-radio-group>

        <pi-radio-group optionType="button" buttonStyle="outline" [(value)]="themeChoice">
            <pi-radio value="light">Light</pi-radio>
            <pi-radio value="dark">Dark</pi-radio>
            <pi-radio value="system">System</pi-radio>
        </pi-radio-group>
    \`,
})
export class RadioButtonExampleComponent {
    protected readonly cadenceValue = signal<string | number | null>('weekly');
    protected readonly themeChoice = signal<string | number | null>('dark');
}`;

    protected readonly formsCode = `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PiRadio, PiRadioGroup } from '@ng-pi/data-entry/radio';

@Component({
    selector: 'app-radio-forms-example',
    standalone: true,
    imports: [ReactiveFormsModule, PiRadioGroup, PiRadio],
    template: \`
        <pi-radio-group [formControl]="reactiveControl">
            <pi-radio value="free">Free</pi-radio>
            <pi-radio value="pro">Pro</pi-radio>
            <pi-radio value="team">Team</pi-radio>
        </pi-radio-group>
    \`,
})
export class RadioFormsExampleComponent {
    protected readonly reactiveControl = new FormControl<string | null>('pro');
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'PiRadioGroup.value',
            kind: 'model',
            type: 'string | number | null',
            defaultValue: 'null',
            description: 'DATA_ENTRY.RADIO.API.GROUP_VALUE',
        },
        {
            name: 'PiRadioGroup.direction',
            kind: 'input',
            type: "'horizontal' | 'vertical'",
            defaultValue: "'horizontal'",
            description: 'DATA_ENTRY.RADIO.API.GROUP_DIRECTION',
        },
        {
            name: 'PiRadioGroup.optionType',
            kind: 'input',
            type: "'default' | 'button'",
            defaultValue: "'default'",
            description: 'DATA_ENTRY.RADIO.API.OPTION_TYPE',
        },
        {
            name: 'PiRadioGroup.buttonStyle',
            kind: 'input',
            type: "'solid' | 'outline'",
            defaultValue: "'outline'",
            description: 'DATA_ENTRY.RADIO.API.BUTTON_STYLE',
        },
        {
            name: 'PiRadioGroup.animated',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'true',
            description: 'DATA_ENTRY.RADIO.API.ANIMATED',
        },
        {
            name: 'PiRadio.value',
            kind: 'input',
            type: 'string | number',
            defaultValue: "''",
            description: 'DATA_ENTRY.RADIO.API.VALUE',
        },
        {
            name: 'PiRadio.disabled',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_ENTRY.RADIO.API.DISABLED',
        },
    ];
}
