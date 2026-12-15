import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import {
    PiInputNumber,
    PiNumberSeparatorDirective,
    PiNumberSeparatorPipe,
} from '@ng-pi/data-entry/input-number';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-input-number-demo-page',
    imports: [
        TranslatePipe,
        DemoCardComponent,
        ApiTableComponent,
        PiInputNumber,
        PiNumberSeparatorPipe,
        PiNumberSeparatorDirective,
        ReactiveFormsModule,
    ],
    templateUrl: './input-number-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputNumberDemoPageComponent {
    protected readonly stackedValue = signal<number | null>(42);
    protected readonly splitValue = signal<number | null>(12);
    protected readonly plainNumberValue = signal<number | null>(1250000);
    protected readonly currencyValue = signal<number | null>(1250000);
    protected readonly percentValue = signal<number | null>(24.5);

    protected readonly reactiveControl = new FormControl<number | null>(50);
    protected readonly reactiveValue = toSignal(this.reactiveControl.valueChanges, {
        initialValue: this.reactiveControl.value,
    });

    protected readonly directiveControl = new FormControl<number | null>(9876543.21);
    protected readonly directiveValue = toSignal(this.directiveControl.valueChanges, {
        initialValue: this.directiveControl.value,
    });

    protected readonly sizesCode = `import { Component } from '@angular/core';
import { PiInputNumber } from '@ng-pi/data-entry/input-number';

@Component({
    selector: 'app-input-number-sizes',
    standalone: true,
    imports: [PiInputNumber],
    template: \`
        <pi-input-number size="sm" [value]="10" />
        <pi-input-number size="md" [value]="25" />
        <pi-input-number size="lg" [value]="100" />
    \`,
})
export class InputNumberSizesComponent {}`;

    protected readonly controlsCode = `import { Component, signal } from '@angular/core';
import { PiInputNumber } from '@ng-pi/data-entry/input-number';

@Component({
    selector: 'app-input-number-controls',
    standalone: true,
    imports: [PiInputNumber],
    template: \`
        <pi-input-number controlsMode="stacked" [(value)]="stackedValue" [min]="0" [max]="100" />
        <pi-input-number controlsMode="split" [(value)]="splitValue" [min]="0" [max]="50" />
        <pi-input-number controlsMode="none" [(value)]="plainNumberValue" separator />
    \`,
})
export class InputNumberControlsComponent {
    protected readonly stackedValue = signal<number | null>(10);
    protected readonly splitValue = signal<number | null>(5);
    protected readonly plainNumberValue = signal<number | null>(12500);
}`;

    protected readonly separatorCode = `import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PiNumberSeparatorDirective, PiNumberSeparatorPipe } from '@ng-pi/data-entry/input-number';

@Component({
    selector: 'app-input-number-separator',
    standalone: true,
    imports: [ReactiveFormsModule, PiNumberSeparatorPipe, PiNumberSeparatorDirective],
    template: \`
        <span>{{ currencyValue() | piNumberSeparator:',':'.':2 }}</span>
        <input type="text" piNumberSeparator [formControl]="directiveControl" />
    \`,
})
export class InputNumberSeparatorComponent {
    protected readonly currencyValue = signal<number | null>(12500.5);
    protected readonly directiveControl = new FormControl<number | null>(50000);
}`;

    protected readonly statesCode = `import { Component, signal } from '@angular/core';
import { PiInputNumber } from '@ng-pi/data-entry/input-number';

@Component({
    selector: 'app-input-number-states',
    standalone: true,
    imports: [PiInputNumber],
    template: \`
        <pi-input-number [value]="12" />
        <pi-input-number [value]="12" disabled />
        <pi-input-number [value]="999" status="error" />
        <pi-input-number [(value)]="currencyValue" prefix="$" [precision]="2" separator [step]="10" />
        <pi-input-number [(value)]="percentValue" suffix="%" [step]="0.5" [min]="0" [max]="100" />
    \`,
})
export class InputNumberStatesComponent {
    protected readonly currencyValue = signal<number | null>(1250);
    protected readonly percentValue = signal<number | null>(25.5);
}`;

    protected readonly formsCode = `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PiInputNumber } from '@ng-pi/data-entry/input-number';

@Component({
    selector: 'app-input-number-forms',
    standalone: true,
    imports: [ReactiveFormsModule, PiInputNumber],
    template: \`<pi-input-number [formControl]="reactiveControl" [min]="0" [max]="100" />\`,
})
export class InputNumberFormsComponent {
    protected readonly reactiveControl = new FormControl<number | null>(42);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'value',
            kind: 'model',
            type: 'number | null',
            defaultValue: 'null',
            description: 'DATA_ENTRY.INPUT_NUMBER.API.VALUE',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md' | 'lg'",
            defaultValue: "'lg'",
            description: 'DATA_ENTRY.INPUT_NUMBER.API.SIZE',
        },
        {
            name: 'controlsMode',
            kind: 'input',
            type: "'stacked' | 'split' | 'none'",
            defaultValue: "'stacked'",
            description: 'DATA_ENTRY.INPUT_NUMBER.API.CONTROLS_MODE',
        },
        {
            name: 'separator / decimalSeparator',
            kind: 'input',
            type: 'boolean | string / string',
            defaultValue: "false / '.'",
            description: 'DATA_ENTRY.INPUT_NUMBER.API.SEPARATOR',
        },
        {
            name: 'piNumberSeparator (Pipe & Directive)',
            kind: 'input',
            type: 'PiNumberSeparatorPipe | input[piNumberSeparator]',
            defaultValue: "','",
            description: 'DATA_ENTRY.INPUT_NUMBER.API.SEPARATOR_PIPE',
        },
        {
            name: 'min / max / step',
            kind: 'input',
            type: 'number',
            defaultValue: 'undefined / undefined / 1',
            description: 'DATA_ENTRY.INPUT_NUMBER.API.MIN_MAX',
        },
        {
            name: 'precision',
            kind: 'input',
            type: 'number | undefined',
            defaultValue: 'undefined',
            description: 'DATA_ENTRY.INPUT_NUMBER.API.PRECISION',
        },
        {
            name: 'prefix / suffix',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'DATA_ENTRY.INPUT_NUMBER.API.AFFIXES',
        },
        {
            name: 'status',
            kind: 'input',
            type: "'default' | 'error'",
            defaultValue: "'default'",
            description: 'DATA_ENTRY.INPUT_NUMBER.API.STATUS',
        },
    ];
}
