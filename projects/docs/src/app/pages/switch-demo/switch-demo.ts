import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { PiSwitch } from '@pi/data-entry/switch';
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

    protected readonly sizesHtml = `<pi-switch size="sm" />
<pi-switch size="sm" [checked]="true" />
<pi-switch size="md" />
<pi-switch size="md" [checked]="true" />`;

    protected readonly statesHtml = `<pi-switch />
<pi-switch [checked]="true" />
<pi-switch disabled />
<pi-switch disabled [checked]="true" />
<pi-switch loading />
<pi-switch loading [checked]="true" />`;

    protected readonly variantsHtml = `<pi-switch [(checked)]="emailEnabled" description="Receive weekly digest and security alerts.">
    Email notifications
</pi-switch>
<pi-switch [(checked)]="innerTextChecked" checkedLabel="ON" uncheckedLabel="OFF" />`;

    protected readonly iconsHtml = `<!-- Single icon in both states -->
<pi-switch [(checked)]="singleIconChecked" icon="bell">Alerts</pi-switch>

<!-- Distinct active / inactive icons -->
<pi-switch [(checked)]="themeIconChecked" activeIcon="sun" inactiveIcon="moon">Theme</pi-switch>
<pi-switch [(checked)]="checkIconChecked" activeIcon="check" inactiveIcon="x" size="sm">Confirmed</pi-switch>`;

    protected readonly formsHtml = `<pi-switch [formControl]="reactiveControl">Dark mode sync</pi-switch>`;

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
