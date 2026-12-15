import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { PiCheckbox, PiCheckboxGroup } from '@ng-pi/data-entry/checkbox';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-checkbox-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiCheckbox, PiCheckboxGroup, ReactiveFormsModule],
    templateUrl: './checkbox-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CheckboxDemoPageComponent {
    protected readonly basicChecked = signal(true);
    protected readonly groupSelection = signal<ReadonlyArray<string | number>>(['angular', 'svelte']);

    private readonly _allItems = ['direct', 'mentions', 'weekly'] as const;
    protected readonly selectedItems = signal<ReadonlyArray<string | number>>(['direct', 'mentions']);
    protected readonly allChecked = computed(
        () => this.selectedItems().length === this._allItems.length
    );
    protected readonly isIndeterminate = computed(() => {
        const count = this.selectedItems().length;
        return count > 0 && count < this._allItems.length;
    });

    protected readonly reactiveControl = new FormControl(true, { nonNullable: true });
    protected readonly reactiveValue = toSignal(this.reactiveControl.valueChanges, {
        initialValue: this.reactiveControl.value,
    });

    protected readonly statesCode = `import { Component } from '@angular/core';
import { PiCheckbox } from '@ng-pi/data-entry/checkbox';

@Component({
    selector: 'app-checkbox-states',
    standalone: true,
    imports: [PiCheckbox],
    template: \`
        <pi-checkbox>Accept terms</pi-checkbox>
        <pi-checkbox [checked]="true">Subscribed</pi-checkbox>
        <pi-checkbox [indeterminate]="true">Partial selection</pi-checkbox>
        <pi-checkbox disabled>Disabled unchecked</pi-checkbox>
        <pi-checkbox disabled [checked]="true">Disabled checked</pi-checkbox>
        <pi-checkbox status="error">Required agreement</pi-checkbox>
    \`,
})
export class CheckboxStatesComponent {}`;

    protected readonly sizesCode = `import { Component } from '@angular/core';
import { PiCheckbox } from '@ng-pi/data-entry/checkbox';

@Component({
    selector: 'app-checkbox-sizes',
    standalone: true,
    imports: [PiCheckbox],
    template: \`
        <pi-checkbox size="sm" [checked]="true">Compact label (16px)</pi-checkbox>
        <pi-checkbox size="md" [checked]="true" description="Require a verification code on sign-in.">
            Two-factor authentication (20px)
        </pi-checkbox>
    \`,
})
export class CheckboxSizesComponent {}`;

    protected readonly selectAllCode = `import { Component, computed, signal } from '@angular/core';
import { PiCheckbox, PiCheckboxGroup } from '@ng-pi/data-entry/checkbox';

@Component({
    selector: 'app-checkbox-select-all',
    standalone: true,
    imports: [PiCheckbox, PiCheckboxGroup],
    template: \`
        <pi-checkbox
            [checked]="allChecked()"
            [indeterminate]="isIndeterminate()"
            (checkedChange)="onToggleAll(\$event)"
        >
            Select all notifications
        </pi-checkbox>
        <pi-checkbox-group direction="vertical" size="sm" [(value)]="selectedItems">
            <pi-checkbox value="direct">Direct messages</pi-checkbox>
            <pi-checkbox value="mentions">Mentions &amp; replies</pi-checkbox>
            <pi-checkbox value="weekly">Weekly summary</pi-checkbox>
        </pi-checkbox-group>
    \`,
})
export class CheckboxSelectAllComponent {
    private readonly _all = ['direct', 'mentions', 'weekly'] as const;
    protected readonly selectedItems = signal<readonly (string | number)[]>(['direct']);
    protected readonly allChecked = computed(() => this.selectedItems().length === this._all.length);
    protected readonly isIndeterminate = computed(
        () => this.selectedItems().length > 0 && this.selectedItems().length < this._all.length
    );

    protected onToggleAll(checked: boolean): void {
        this.selectedItems.set(checked ? [...this._all] : []);
    }
}`;

    protected readonly formsCode = `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PiCheckbox } from '@ng-pi/data-entry/checkbox';

@Component({
    selector: 'app-checkbox-forms',
    standalone: true,
    imports: [ReactiveFormsModule, PiCheckbox],
    template: \`
        <pi-checkbox [formControl]="reactiveControl">
            Enable release notifications
        </pi-checkbox>
    \`,
})
export class CheckboxFormsComponent {
    protected readonly reactiveControl = new FormControl(true);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'checked',
            kind: 'model',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_ENTRY.CHECKBOX.API.CHECKED',
        },
        {
            name: 'indeterminate',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_ENTRY.CHECKBOX.API.INDETERMINATE',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md'",
            defaultValue: "'md'",
            description: 'DATA_ENTRY.CHECKBOX.API.SIZE',
        },
        {
            name: 'status',
            kind: 'input',
            type: "'' | 'error'",
            defaultValue: "''",
            description: 'DATA_ENTRY.CHECKBOX.API.STATUS',
        },
        {
            name: 'description',
            kind: 'input',
            type: 'string | undefined',
            defaultValue: 'undefined',
            description: 'DATA_ENTRY.CHECKBOX.API.DESCRIPTION',
        },
        {
            name: 'PiCheckboxGroup.value',
            kind: 'model',
            type: 'ReadonlyArray<string | number>',
            defaultValue: '[]',
            description: 'DATA_ENTRY.CHECKBOX.API.GROUP_VALUE',
        },
        {
            name: 'PiCheckboxGroup.direction',
            kind: 'input',
            type: "'horizontal' | 'vertical'",
            defaultValue: "'horizontal'",
            description: 'DATA_ENTRY.CHECKBOX.API.GROUP_DIRECTION',
        },
    ];

    protected onToggleAll(checked: boolean): void {
        this.selectedItems.set(checked ? [...this._allItems] : []);
    }
}
