import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiEditorComponent } from '@ng-pi/data-entry/editor';
import { PiFormFieldComponent } from '@ng-pi/data-entry/form';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-editor-demo-page',
    imports: [
        ReactiveFormsModule,
        TranslatePipe,
        DemoCardComponent,
        ApiTableComponent,
        PiEditorComponent,
        PiFormFieldComponent,
        ButtonComponent,
    ],
    templateUrl: './editor-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class EditorDemoPageComponent {
    protected readonly htmlContent = signal(
        '<h2>Release Notes</h2><p>Edit this text or test <strong>formatting</strong>, <em>lists</em>, and <u>quotes</u>.</p>'
    );

    private readonly _formTick = signal(0);
    protected readonly articleControl = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
    });
    protected readonly articleForm = new FormGroup({
        body: this.articleControl,
    });

    protected readonly articleInvalid = computed(() => {
        this._formTick();
        return (
            this.articleControl.invalid &&
            (this.articleControl.touched || this.articleControl.dirty)
        );
    });

    constructor() {
        effect((onCleanup) => {
            const sub = this.articleForm.events.subscribe(() => {
                this._formTick.update((v) => v + 1);
            });
            onCleanup(() => sub.unsubscribe());
        });
    }

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { PiEditor } from '@ng-pi/data-entry/editor';

@Component({
    selector: 'app-editor-basic',
    standalone: true,
    imports: [PiEditor],
    template: \`<pi-editor [(value)]="htmlContent" placeholder="Write rich content..." />\`,
})
export class EditorBasicComponent {
    protected readonly htmlContent = signal('<h2>Release Notes</h2><p>Edit content here.</p>');
}`;

    protected readonly formFieldCode = `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { PiEditor } from '@ng-pi/data-entry/editor';
import { PiFormField } from '@ng-pi/data-entry/form';

@Component({
    selector: 'app-editor-form',
    standalone: true,
    imports: [ReactiveFormsModule, PiFormField, PiEditor],
    template: \`
        <pi-form-field label="Article Body" hint="Supports bold, lists, headings, and blockquotes.">
            <pi-editor [formControl]="articleControl" />
        </pi-form-field>
    \`,
})
export class EditorFormComponent {
    protected readonly articleControl = new FormControl('', {
        nonNullable: true,
        validators: [Validators.required],
    });
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'string', defaultValue: "''", description: 'DATA_ENTRY.EDITOR.API.VALUE' },
        { name: 'placeholder', kind: 'input', type: 'string', defaultValue: "'Write something...'", description: 'DATA_ENTRY.EDITOR.API.PLACEHOLDER' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_ENTRY.EDITOR.API.DISABLED' },
        { name: 'readonly', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_ENTRY.EDITOR.API.READONLY' },
        { name: 'minHeight', kind: 'input', type: 'string', defaultValue: "'160px'", description: 'DATA_ENTRY.EDITOR.API.MIN_HEIGHT' },
        { name: 'maxHeight', kind: 'input', type: 'string | null', defaultValue: 'null', description: 'DATA_ENTRY.EDITOR.API.MAX_HEIGHT' },
        { name: 'status', kind: 'input', type: "'default' | 'error'", defaultValue: "'default'", description: 'DATA_ENTRY.EDITOR.API.STATUS' },
    ];

    protected injectXssPayload(): void {
        this.htmlContent.set(
            '<img src=x onerror=alert(1)><script>alert(1)</script><p style="color:red" onclick="evil()"><strong>Safe</strong> text</p><span class="pi-text-lg evil-class">Large safe text</span>'
        );
    }

    protected resetEditor(): void {
        this.htmlContent.set(
            '<h2>Release Notes</h2><p>Edit this text or test <strong>formatting</strong>, <em>lists</em>, and <u>quotes</u>.</p>'
        );
    }

    protected validateArticle(): void {
        this.articleForm.markAllAsTouched();
        this._formTick.update((v) => v + 1);
    }

    protected resetArticle(): void {
        this.articleForm.reset();
        this._formTick.update((v) => v + 1);
    }
}
