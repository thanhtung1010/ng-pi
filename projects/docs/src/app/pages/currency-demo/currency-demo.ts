import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { PiCurrencyDirective, PiCurrencyPipe } from '@ng-pi/data-entry/currency';
import { InputComponent } from '@ng-pi/data-entry/input';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-currency-demo-page',
    imports: [
        TranslatePipe,
        ReactiveFormsModule,
        DemoCardComponent,
        ApiTableComponent,
        InputComponent,
        PiCurrencyDirective,
        PiCurrencyPipe,
    ],
    templateUrl: './currency-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CurrencyDemoPageComponent {
    protected readonly vndControl = new FormControl<number | null>(1500000);
    protected readonly vndValue = toSignal(this.vndControl.valueChanges, {
        initialValue: this.vndControl.value,
    });

    protected readonly usdControl = new FormControl<number | null>(1249.95);
    protected readonly usdValue = toSignal(this.usdControl.valueChanges, {
        initialValue: this.usdControl.value,
    });

    protected readonly clampedControl = new FormControl<number | null>(250000);
    protected readonly clampedValue = toSignal(this.clampedControl.valueChanges, {
        initialValue: this.clampedControl.value,
    });

    protected readonly formatOnInputControl = new FormControl<number | null>(485000);
    protected readonly formatOnInputValue = toSignal(this.formatOnInputControl.valueChanges, {
        initialValue: this.formatOnInputControl.value,
    });

    protected readonly formatOnBlurControl = new FormControl<number | null>(485000);
    protected readonly formatOnBlurValue = toSignal(this.formatOnBlurControl.valueChanges, {
        initialValue: this.formatOnBlurControl.value,
    });

    protected readonly negativeControl = new FormControl<number | null>(-1250.5);
    protected readonly negativeValue = toSignal(this.negativeControl.valueChanges, {
        initialValue: this.negativeControl.value,
    });

    protected readonly disabledControl = new FormControl<number | null>({
        value: 3200000,
        disabled: true,
    });

    protected readonly readonlyControl = new FormControl<number | null>(890.25);

    protected readonly pipeSampleAmount = signal<number>(12500000);
    protected readonly pipeUsdAmount = signal<number>(18450.75);

    protected readonly presetsCode = `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PiCurrencyDirective } from '@ng-pi/data-entry/currency';
import { InputComponent } from '@ng-pi/data-entry/input';

@Component({
    selector: 'app-currency-presets',
    imports: [ReactiveFormsModule, InputComponent, PiCurrencyDirective],
    template: \`
        <pi-input piCurrency currency="VND" [formControl]="vndControl" allowClear />
        <pi-input piCurrency currency="USD" [formControl]="usdControl" allowClear />
    \`,
})
export class CurrencyPresetsComponent {
    readonly vndControl = new FormControl<number | null>(1500000);
    readonly usdControl = new FormControl<number | null>(1249.95);
}`;

    protected readonly clampingCode = `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PiCurrencyDirective } from '@ng-pi/data-entry/currency';
import { InputComponent } from '@ng-pi/data-entry/input';

@Component({
    selector: 'app-currency-clamping',
    imports: [ReactiveFormsModule, InputComponent, PiCurrencyDirective],
    template: \`
        <pi-input
            piCurrency
            currency="VND"
            [min]="10000"
            [max]="5000000"
            [allowNegative]="false"
            [formControl]="clampedControl"
        />
    \`,
})
export class CurrencyClampingComponent {
    readonly clampedControl = new FormControl<number | null>(250000);
}`;

    protected readonly formatOnCode = `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PiCurrencyDirective } from '@ng-pi/data-entry/currency';

@Component({
    selector: 'app-currency-format-on',
    imports: [ReactiveFormsModule, PiCurrencyDirective],
    template: \`
        <input type="text" piCurrency currency="VND" formatOn="input" [formControl]="onInputCtrl" />
        <input type="text" piCurrency currency="VND" formatOn="blur" [formControl]="onBlurCtrl" />
    \`,
})
export class CurrencyFormatOnComponent {
    readonly onInputCtrl = new FormControl<number | null>(485000);
    readonly onBlurCtrl = new FormControl<number | null>(485000);
}`;

    protected readonly statesCode = `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PiCurrencyDirective } from '@ng-pi/data-entry/currency';
import { InputComponent } from '@ng-pi/data-entry/input';

@Component({
    selector: 'app-currency-states',
    imports: [ReactiveFormsModule, InputComponent, PiCurrencyDirective],
    template: \`
        <pi-input piCurrency currency="USD" [allowNegative]="true" [formControl]="negativeCtrl" />
        <pi-input piCurrency currency="VND" [formControl]="disabledCtrl" />
        <pi-input piCurrency currency="USD" [readonly]="true" [formControl]="readonlyCtrl" />
    \`,
})
export class CurrencyStatesComponent {
    readonly negativeCtrl = new FormControl<number | null>(-1250.5);
    readonly disabledCtrl = new FormControl<number | null>({ value: 3200000, disabled: true });
    readonly readonlyCtrl = new FormControl<number | null>(890.25);
}`;

    protected readonly pipeCode = `import { Component, signal } from '@angular/core';
import { PiCurrencyPipe } from '@ng-pi/data-entry/currency';

@Component({
    selector: 'app-currency-pipe',
    imports: [PiCurrencyPipe],
    template: \`
        <div>{{ amount() | piCurrency:'VND' }}</div>
        <div>{{ amount() | piCurrency:'VND':true }}</div>
        <div>{{ usdAmount() | piCurrency:'USD' }}</div>
        <div>{{ usdAmount() | piCurrency:'USD':true }}</div>
        <div>{{ usdAmount() | piCurrency:'EUR' }}</div>
        <div>{{ amount() | piCurrency:'JPY' }}</div>
    \`,
})
export class CurrencyPipeComponent {
    readonly amount = signal(12500000);
    readonly usdAmount = signal(18450.75);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'currency',
            kind: 'input',
            type: "'VND' | 'USD' | 'EUR' | 'JPY' | 'KRW' | string",
            defaultValue: "'VND'",
            description: 'DATA_ENTRY.CURRENCY.API.CURRENCY',
        },
        {
            name: 'locale',
            kind: 'input',
            type: 'string',
            defaultValue: 'preset locale',
            description: 'DATA_ENTRY.CURRENCY.API.LOCALE',
        },
        {
            name: 'precision',
            kind: 'input',
            type: 'number',
            defaultValue: '0 (VND/JPY/KRW) | 2 (USD/EUR)',
            description: 'DATA_ENTRY.CURRENCY.API.PRECISION',
        },
        {
            name: 'formatOn',
            kind: 'input',
            type: "'input' | 'blur'",
            defaultValue: "'input'",
            description: 'DATA_ENTRY.CURRENCY.API.FORMAT_ON',
        },
        {
            name: 'min / max',
            kind: 'input',
            type: 'number | undefined',
            defaultValue: 'undefined',
            description: 'DATA_ENTRY.CURRENCY.API.MIN_MAX',
        },
        {
            name: 'allowNegative',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'true',
            description: 'DATA_ENTRY.CURRENCY.API.ALLOW_NEGATIVE',
        },
        {
            name: 'showSymbol',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'true',
            description: 'DATA_ENTRY.CURRENCY.API.SHOW_SYMBOL',
        },
        {
            name: 'piCurrency (pipe)',
            kind: 'input',
            type: 'PiCurrencyCode | PiCurrencyConfig, compact?: boolean',
            defaultValue: "service default",
            description: 'DATA_ENTRY.CURRENCY.API.PIPE',
        },
        {
            name: 'providePiCurrency()',
            kind: 'input',
            type: 'PiCurrencyConfig',
            defaultValue: "{ currency: 'VND', locale: 'vi-VN' }",
            description: 'DATA_ENTRY.CURRENCY.API.PROVIDER',
        },
    ];
}
