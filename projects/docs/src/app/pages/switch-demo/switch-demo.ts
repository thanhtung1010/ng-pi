import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-switch-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiSwitch, ReactiveFormsModule],
    templateUrl: './switch-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SwitchDemoPageComponent {
    protected readonly emailEnabled = signal(true);
    protected readonly autoSave = signal(false);
    protected readonly innerTextChecked = signal(true);
    protected readonly singleIconChecked = signal(true);
    protected readonly themeIconChecked = signal(false);
    protected readonly checkIconChecked = signal(true);

    protected readonly reactiveControl = new FormControl(true, { nonNullable: true });
    protected readonly reactiveValue = toSignal(this.reactiveControl.valueChanges, {
        initialValue: this.reactiveControl.value,
    });

    protected readonly sizesCode = `import { Component } from '@angular/core';
import { PiSwitch } from '@ng-pi/data-entry/switch';

@Component({
    selector: 'app-switch-sizes',
    standalone: true,
    imports: [PiSwitch],
    template: \`
        <pi-switch size="sm" />
        <pi-switch size="sm" [checked]="true" />
        <pi-switch size="md" />
        <pi-switch size="md" [checked]="true" />
    \`,
})
export class SwitchSizesComponent {}`;

    protected readonly statesCode = `import { Component } from '@angular/core';
import { PiSwitch } from '@ng-pi/data-entry/switch';

@Component({
    selector: 'app-switch-states',
    standalone: true,
    imports: [PiSwitch],
    template: \`
        <pi-switch />
        <pi-switch [checked]="true" />
        <pi-switch disabled />
        <pi-switch disabled [checked]="true" />
        <pi-switch loading />
        <pi-switch loading [checked]="true" />
    \`,
})
export class SwitchStatesComponent {}`;

    protected readonly variantsCode = `import { Component, signal } from '@angular/core';
import { PiSwitch } from '@ng-pi/data-entry/switch';

@Component({
    selector: 'app-switch-variants',
    standalone: true,
    imports: [PiSwitch],
    template: \`
        <pi-switch [(checked)]="emailEnabled" description="Receive weekly digest and security alerts.">
            Email notifications
        </pi-switch>
        <pi-switch [(checked)]="innerTextChecked" checkedLabel="ON" uncheckedLabel="OFF" />
    \`,
})
export class SwitchVariantsComponent {
    protected readonly emailEnabled = signal(true);
    protected readonly innerTextChecked = signal(false);
}`;

    protected readonly iconsCode = `import { Component, signal } from '@angular/core';
import { PiSwitch } from '@ng-pi/data-entry/switch';

@Component({
    selector: 'app-switch-icons',
    standalone: true,
    imports: [PiSwitch],
    template: \`
        <pi-switch [(checked)]="singleIconChecked" icon="bell">Alerts</pi-switch>
        <pi-switch [(checked)]="themeIconChecked" activeIcon="sun" inactiveIcon="moon">Theme</pi-switch>
        <pi-switch [(checked)]="checkIconChecked" activeIcon="check" inactiveIcon="x" size="sm">Confirmed</pi-switch>
    \`,
})
export class SwitchIconsComponent {
    protected readonly singleIconChecked = signal(true);
    protected readonly themeIconChecked = signal(false);
    protected readonly checkIconChecked = signal(true);
}`;

    protected readonly formsCode = `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PiSwitch } from '@ng-pi/data-entry/switch';

@Component({
    selector: 'app-switch-forms',
    standalone: true,
    imports: [ReactiveFormsModule, PiSwitch],
    template: \`<pi-switch [formControl]="reactiveControl">Dark mode sync</pi-switch>\`,
})
export class SwitchFormsComponent {
    protected readonly reactiveControl = new FormControl(false);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'checked',
            kind: 'model',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_ENTRY.SWITCH.API.CHECKED',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md'",
            defaultValue: "'md'",
            description: 'DATA_ENTRY.SWITCH.API.SIZE',
        },
        {
            name: 'disabled',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_ENTRY.SWITCH.API.DISABLED',
        },
        {
            name: 'loading',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_ENTRY.SWITCH.API.LOADING',
        },
        {
            name: 'checkedLabel / uncheckedLabel',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'DATA_ENTRY.SWITCH.API.LABELS',
        },
        {
            name: 'icon',
            kind: 'input',
            type: 'string | null',
            defaultValue: 'null',
            description: 'DATA_ENTRY.SWITCH.API.ICON',
        },
        {
            name: 'activeIcon / inactiveIcon',
            kind: 'input',
            type: 'string | null',
            defaultValue: 'null',
            description: 'DATA_ENTRY.SWITCH.API.ACTIVE_ICONS',
        },
        {
            name: 'description',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'DATA_ENTRY.SWITCH.API.DESCRIPTION',
        },
    ];
}
