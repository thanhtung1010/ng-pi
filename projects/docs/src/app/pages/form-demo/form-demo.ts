import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiEditorComponent } from '@ng-pi/data-entry/editor';
import { PiForm, PiFormFieldComponent } from '@ng-pi/data-entry/form';
import { InputComponent } from '@ng-pi/data-entry/input';
import { PiInputNumber } from '@ng-pi/data-entry/input-number';
import { IPiSelectOption, PiSelect } from '@ng-pi/data-entry/select';
import { PiTextareaComponent } from '@ng-pi/data-entry/textarea';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-form-demo-page',
    imports: [
        ReactiveFormsModule,
        TranslatePipe,
        DemoCardComponent,
        ApiTableComponent,
        PiForm,
        PiFormFieldComponent,
        InputComponent,
        PiInputNumber,
        PiSelect,
        PiTextareaComponent,
        PiEditorComponent,
        ButtonComponent,
    ],
    templateUrl: './form-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class FormDemoPageComponent {
    protected readonly submittedMsg = signal('');
    private readonly _formTick = signal(0);

    protected readonly standaloneEmail = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
    });

    protected readonly emailControl = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.email],
    });
    protected readonly seatsControl = new FormControl<number | null>(null, [
        Validators.required,
        Validators.min(1),
        Validators.max(500),
    ]);
    protected readonly roleControl = new FormControl<string | null>(null, [Validators.required]);
    protected readonly bioControl = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required, Validators.minLength(10)],
    });
    protected readonly notesControl = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
    });

    protected readonly profileForm = new FormGroup({
        email: this.emailControl,
        seats: this.seatsControl,
        role: this.roleControl,
        bio: this.bioControl,
        notes: this.notesControl,
    });

    protected readonly roleOptions: readonly IPiSelectOption[] = [
        { label: 'Administrator', value: 'admin' },
        { label: 'Editor', value: 'editor' },
        { label: 'Viewer', value: 'viewer' },
    ];

    protected readonly fieldInvalid = computed(() => {
        this._formTick();
        return {
            email: this.emailControl.invalid && (this.emailControl.touched || this.emailControl.dirty),
            role: this.roleControl.invalid && (this.roleControl.touched || this.roleControl.dirty),
            bio: this.bioControl.invalid && (this.bioControl.touched || this.bioControl.dirty),
            notes: this.notesControl.invalid && (this.notesControl.touched || this.notesControl.dirty),
        };
    });

    protected readonly formStatusText = computed(() => {
        this._formTick();
        return this.profileForm.valid ? 'Valid' : 'Incomplete / Invalid';
    });

    constructor() {
        effect((onCleanup) => {
            const sub = this.profileForm.events.subscribe(() => {
                this._formTick.update((v) => v + 1);
            });
            onCleanup(() => sub.unsubscribe());
        });
    }

    protected readonly code = `import { Component } from '@angular/core';
import { PiForm, PiFormField } from '@ng-pi/data-entry/form';
import { PiInput } from '@ng-pi/data-entry/input';

@Component({
    selector: 'app-form-basic',
    standalone: true,
    imports: [PiForm, PiFormField, PiInput],
    template: \`
        <pi-form (submitted)="onSubmit()">
            <pi-form-field label="Workspace Name" required hint="Visible in URLs.">
                <pi-input placeholder="Acme Corp" />
            </pi-form-field>
        </pi-form>
    \`,
})
export class FormBasicComponent {
    protected onSubmit(): void {
        console.log('Form submitted');
    }
}`;

    protected readonly standaloneCode = `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { PiFormField } from '@ng-pi/data-entry/form';
import { PiInput } from '@ng-pi/data-entry/input';

@Component({
    selector: 'app-form-field-standalone',
    standalone: true,
    imports: [ReactiveFormsModule, PiFormField, PiInput],
    template: \`
        <pi-form-field label="Email" hint="We'll never share your email.">
            <pi-input placeholder="ada@acme.dev" [formControl]="standaloneEmail" />
        </pi-form-field>
    \`,
})
export class FormFieldStandaloneComponent {
    protected readonly standaloneEmail = new FormControl('');
}`;

    protected readonly reactiveCode = `import { Component } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { PiEditor } from '@ng-pi/data-entry/editor';
import { PiFormField } from '@ng-pi/data-entry/form';
import { PiInput } from '@ng-pi/data-entry/input';
import { PiInputNumber } from '@ng-pi/data-entry/input-number';
import { IPiSelectOption, PiSelect } from '@ng-pi/data-entry/select';
import { PiTextarea } from '@ng-pi/data-entry/textarea';

@Component({
    selector: 'app-form-reactive',
    standalone: true,
    imports: [ReactiveFormsModule, PiFormField, PiInput, PiInputNumber, PiSelect, PiTextarea, PiEditor],
    template: \`
        <form [formGroup]="profileForm">
            <pi-form-field label="Work Email" hint="Used for workspace notifications.">
                <pi-input [formControl]="emailControl" />
            </pi-form-field>
            <pi-form-field label="Team Seats" hint="Between 1 and 500 seats.">
                <pi-input-number [formControl]="seatsControl" [min]="1" [max]="500" />
            </pi-form-field>
            <pi-form-field label="Default Role" hint="Assigned to invited members.">
                <pi-select [options]="roleOptions" [formControl]="roleControl" />
            </pi-form-field>
            <pi-form-field label="Summary" hint="At least 10 characters.">
                <pi-textarea [formControl]="bioControl" [rows]="3" />
            </pi-form-field>
            <pi-form-field label="Release Notes" hint="Rich text notes.">
                <pi-editor [formControl]="notesControl" />
            </pi-form-field>
        </form>
    \`,
})
export class FormReactiveComponent {
    protected readonly emailControl = new FormControl('', [Validators.required, Validators.email]);
    protected readonly seatsControl = new FormControl<number | null>(null, [Validators.required]);
    protected readonly roleControl = new FormControl<string | null>(null, [Validators.required]);
    protected readonly bioControl = new FormControl('', [Validators.required, Validators.minLength(10)]);
    protected readonly notesControl = new FormControl('', [Validators.required]);
    protected readonly roleOptions: readonly IPiSelectOption[] = [
        { label: 'Administrator', value: 'admin' },
        { label: 'Editor', value: 'editor' },
    ];
    protected readonly profileForm = new FormGroup({
        email: this.emailControl,
        seats: this.seatsControl,
        role: this.roleControl,
        bio: this.bioControl,
        notes: this.notesControl,
    });
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'layout (pi-form)', kind: 'input', type: "'vertical' | 'horizontal'", defaultValue: "'vertical'", description: 'DATA_ENTRY.FORM.API.LAYOUT' },
        { name: 'labelWidth (pi-form)', kind: 'input', type: 'string', defaultValue: "'140px'", description: 'DATA_ENTRY.FORM.API.LABEL_WIDTH' },
        { name: 'submitted / resetForm (pi-form)', kind: 'output', type: 'void', defaultValue: '—', description: 'DATA_ENTRY.FORM.API.SUBMITTED' },
        { name: 'label (pi-form-field)', kind: 'input', type: 'string', defaultValue: "''", description: 'DATA_ENTRY.FORM.API.LABEL' },
        { name: 'required (pi-form-field)', kind: 'input', type: 'boolean | undefined', defaultValue: 'undefined', description: 'DATA_ENTRY.FORM.API.REQUIRED' },
        { name: 'hint (pi-form-field)', kind: 'input', type: 'string', defaultValue: "''", description: 'DATA_ENTRY.FORM.API.HINT' },
        { name: 'error (pi-form-field)', kind: 'input', type: 'string', defaultValue: "''", description: 'DATA_ENTRY.FORM.API.ERROR' },
        { name: 'forId (pi-form-field)', kind: 'input', type: 'string', defaultValue: "''", description: 'DATA_ENTRY.FORM.API.FOR_ID' },
    ];

    protected validateAll(): void {
        this.profileForm.markAllAsTouched();
        this._formTick.update((v) => v + 1);
    }

    protected resetAll(): void {
        this.profileForm.reset();
        this._formTick.update((v) => v + 1);
    }
}
