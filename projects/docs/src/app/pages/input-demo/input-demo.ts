import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import { ButtonComponent } from '@ng-pi/base/button';
import { InputComponent } from '@ng-pi/data-entry/input';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-input-demo-page',
    imports: [
        TranslatePipe,
        DemoCardComponent,
        ApiTableComponent,
        InputComponent,
        ButtonComponent,
        ReactiveFormsModule,
        FormField,
    ],
    templateUrl: './input-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputDemoPageComponent {
    protected readonly basicValue = signal('Hello Pi UI');
    protected readonly errorSample = signal('invalid-email@');
    protected readonly readonlySample = signal('Read-only value (40px)');
    protected readonly passwordValue = signal('secret-token');
    protected readonly countValue = signal('Angular 22');

    protected readonly reactiveControl = new FormControl('Reactive value', { nonNullable: true });
    protected readonly reactiveDisabled = signal(false);
    protected readonly reactiveValue = toSignal(this.reactiveControl.valueChanges, {
        initialValue: this.reactiveControl.value,
    });
    protected readonly reactiveToggleLabel = computed(() =>
        this.reactiveDisabled() ? 'Enable Control' : 'Disable Control'
    );

    private readonly _signalModel = signal({ username: '' });
    protected readonly profileForm = form(this._signalModel, (path) => {
        required(path.username, { message: 'Username is required' });
    });

    protected readonly signalUsernameValue = computed(() => this.profileForm.username().value());
    protected readonly signalUsernameError = computed(() => {
        const state = this.profileForm.username();
        return state.invalid() && state.touched();
    });
    protected readonly signalErrorMessage = computed(() => {
        const errors = this.profileForm.username().errors();
        return errors[0]?.message ?? 'Invalid value';
    });

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiInput } from '@ng-pi/data-entry/input';

@Component({
    selector: 'app-input-basic',
    standalone: true,
    imports: [PiInput, ButtonComponent],
    template: \`
        <div class="flex items-center gap-2.5">
            <pi-input [(value)]="basicValue" placeholder="Enter text" allowClear />
            <button pi-button variant="primary" size="lg" icon="search">Search</button>
        </div>
    \`,
})
export class InputBasicComponent {
    protected readonly basicValue = signal('');
}`;

    protected readonly variantsCode = `import { Component } from '@angular/core';
import { PiInput } from '@ng-pi/data-entry/input';

@Component({
    selector: 'app-input-variants',
    standalone: true,
    imports: [PiInput],
    template: \`
        <pi-input placeholder="Default outlined (40px)" />
        <pi-input variant="filled" placeholder="Filled variant (40px)" />
        <pi-input variant="borderless" placeholder="Borderless variant (40px)" />
        <pi-input status="error" value="invalid-email@" />
        <pi-input status="warning" placeholder="Warning status (40px)" />
        <pi-input readonly value="Read-only value (40px)" />
        <pi-input disabled placeholder="Disabled input (40px)" />
    \`,
})
export class InputVariantsComponent {}`;

    protected readonly adornmentsCode = `import { Component, signal } from '@angular/core';
import { PiInput } from '@ng-pi/data-entry/input';

@Component({
    selector: 'app-input-adornments',
    standalone: true,
    imports: [PiInput],
    template: \`
        <pi-input prefixIcon="search" placeholder="Search components..." allowClear />
        <pi-input suffixIcon="mail" placeholder="you@example.com" />
        <pi-input addonBefore="https://" addonAfter=".dev" placeholder="angular" />
        <pi-input type="password" [(value)]="passwordValue" prefixIcon="lock" />
        <pi-input [(value)]="countValue" showCount [maxLength]="30" />
    \`,
})
export class InputAdornmentsComponent {
    protected readonly passwordValue = signal('');
    protected readonly countValue = signal('');
}`;

    protected readonly formsCode = `import { Component, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import { PiInput } from '@ng-pi/data-entry/input';

@Component({
    selector: 'app-input-forms',
    standalone: true,
    imports: [ReactiveFormsModule, FormField, PiInput],
    template: \`
        <!-- Reactive Forms (ControlValueAccessor) -->
        <pi-input [formControl]="reactiveControl" allowClear />

        <!-- Angular 22 Signal Forms (FormValueControl<string>) -->
        <pi-input [formField]="profileForm.username" placeholder="Required username" allowClear />
    \`,
})
export class InputFormsComponent {
    protected readonly reactiveControl = new FormControl('');
    private readonly _signalModel = signal({ username: '' });
    protected readonly profileForm = form(this._signalModel, (path) => {
        required(path.username, { message: 'Username is required' });
    });
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'value',
            kind: 'model',
            type: 'string',
            defaultValue: "''",
            description: 'DATA_ENTRY.INPUT.API.VALUE',
        },
        {
            name: 'type',
            kind: 'input',
            type: "'text' | 'password' | 'email' | 'search'...",
            defaultValue: "'text'",
            description: 'DATA_ENTRY.INPUT.API.TYPE',
        },
        {
            name: 'height',
            kind: 'token',
            type: '40px',
            defaultValue: '40px',
            description: 'DATA_ENTRY.INPUT.API.HEIGHT',
        },
        {
            name: 'variant',
            kind: 'input',
            type: "'outlined' | 'filled' | 'borderless'",
            defaultValue: "'outlined'",
            description: 'DATA_ENTRY.INPUT.API.VARIANT',
        },
        {
            name: 'status',
            kind: 'input',
            type: "'' | 'error' | 'warning'",
            defaultValue: "''",
            description: 'DATA_ENTRY.INPUT.API.STATUS',
        },
        {
            name: 'allowClear',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_ENTRY.INPUT.API.ALLOW_CLEAR',
        },
        {
            name: 'passwordToggle',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'true',
            description: 'DATA_ENTRY.INPUT.API.PASSWORD_TOGGLE',
        },
        {
            name: 'showCount / maxLength',
            kind: 'input',
            type: 'boolean / number',
            defaultValue: 'false',
            description: 'DATA_ENTRY.INPUT.API.SHOW_COUNT',
        },
        {
            name: 'prefixIcon / suffixIcon',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'DATA_ENTRY.INPUT.API.ICONS',
        },
        {
            name: 'addonBefore / addonAfter',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'DATA_ENTRY.INPUT.API.ADDONS',
        },
        {
            name: 'cleared',
            kind: 'output',
            type: 'void',
            defaultValue: '—',
            description: 'DATA_ENTRY.INPUT.API.CLEARED',
        },
    ];

    protected onToggleReactiveDisabled(): void {
        const next = !this.reactiveDisabled();
        this.reactiveDisabled.set(next);
        if (next) {
            this.reactiveControl.disable();
        } else {
            this.reactiveControl.enable();
        }
    }
}
