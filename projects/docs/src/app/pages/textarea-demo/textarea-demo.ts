import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiFormFieldComponent } from '@ng-pi/data-entry/form';
import { PiTextareaComponent } from '@ng-pi/data-entry/textarea';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-textarea-demo-page',
    imports: [
        ReactiveFormsModule,
        TranslatePipe,
        DemoCardComponent,
        ApiTableComponent,
        PiTextareaComponent,
        PiFormFieldComponent,
        ButtonComponent,
    ],
    templateUrl: './textarea-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class TextareaDemoPageComponent {
    protected readonly basicValue = signal('');
    protected readonly autoGrowValue = signal('Type multiple lines to see the textarea grow automatically...');
    private readonly _formTick = signal(0);

    protected readonly bioControl = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(10), Validators.maxLength(160)],
    });

    protected readonly profileForm = new FormGroup({
        bio: this.bioControl,
    });

    protected readonly bioInvalid = computed(() => {
        this._formTick();
        return this.bioControl.invalid && (this.bioControl.touched || this.bioControl.dirty);
    });

    constructor() {
        effect((onCleanup) => {
            const sub = this.profileForm.events.subscribe(() => {
                this._formTick.update((v) => v + 1);
            });
            onCleanup(() => sub.unsubscribe());
        });
    }

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { PiTextarea } from '@ng-pi/data-entry/textarea';

@Component({
    selector: 'app-textarea-basic',
    standalone: true,
    imports: [PiTextarea],
    template: \`<pi-textarea [(value)]="notes" placeholder="Write a note..." />\`,
})
export class TextareaBasicComponent {
    protected readonly notes = signal('');
}`;

    protected readonly autoCountCode = `import { Component, signal } from '@angular/core';
import { PiTextarea } from '@ng-pi/data-entry/textarea';

@Component({
    selector: 'app-textarea-auto',
    standalone: true,
    imports: [PiTextarea],
    template: \`
        <pi-textarea [(value)]="autoGrow" autoSize [rows]="2" placeholder="Auto-growing..." />
        <pi-textarea [maxLength]="120" showCount placeholder="Up to 120 characters..." />
    \`,
})
export class TextareaAutoComponent {
    protected readonly autoGrow = signal('');
}`;

    protected readonly formFieldCode = `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { PiFormField } from '@ng-pi/data-entry/form';
import { PiTextarea } from '@ng-pi/data-entry/textarea';

@Component({
    selector: 'app-textarea-form',
    standalone: true,
    imports: [ReactiveFormsModule, PiFormField, PiTextarea],
    template: \`
        <pi-form-field label="Bio" hint="Share a short summary (10–160 characters).">
            <pi-textarea [formControl]="bioControl" [maxLength]="160" showCount />
        </pi-form-field>
    \`,
})
export class TextareaFormComponent {
    protected readonly bioControl = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(10), Validators.maxLength(160)],
    });
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'string', defaultValue: "''", description: 'DATA_ENTRY.TEXTAREA.API.VALUE' },
        { name: 'placeholder', kind: 'input', type: 'string', defaultValue: "''", description: 'DATA_ENTRY.TEXTAREA.API.PLACEHOLDER' },
        { name: 'rows', kind: 'input', type: 'number', defaultValue: '4', description: 'DATA_ENTRY.TEXTAREA.API.ROWS' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_ENTRY.TEXTAREA.API.DISABLED' },
        { name: 'readonly', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_ENTRY.TEXTAREA.API.READONLY' },
        { name: 'maxLength', kind: 'input', type: 'number | null', defaultValue: 'null', description: 'DATA_ENTRY.TEXTAREA.API.MAX_LENGTH' },
        { name: 'showCount', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_ENTRY.TEXTAREA.API.SHOW_COUNT' },
        { name: 'autoSize', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_ENTRY.TEXTAREA.API.AUTO_SIZE' },
        { name: 'resize', kind: 'input', type: "'none' | 'vertical' | 'both'", defaultValue: "'vertical'", description: 'DATA_ENTRY.TEXTAREA.API.RESIZE' },
        { name: 'status', kind: 'input', type: "'default' | 'error'", defaultValue: "'default'", description: 'DATA_ENTRY.TEXTAREA.API.STATUS' },
    ];

    protected validateForm(): void {
        this.profileForm.markAllAsTouched();
        this._formTick.update((v) => v + 1);
    }

    protected resetForm(): void {
        this.profileForm.reset();
        this._formTick.update((v) => v + 1);
    }
}
