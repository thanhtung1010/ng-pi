import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import {
    PI_EDITOR_OUTPUT_FORMAT,
    PI_EDITOR_VALUE,
    PiEditorComponent,
    htmlToPiEditorJson,
    isPiEditorDocument,
    piEditorJsonToHtml,
} from '@ng-pi/data-entry/editor';
import { PiFormFieldComponent } from '@ng-pi/data-entry/form';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

const INITIAL_HTML =
    '<h2>Release Notes</h2><p>Edit this text or test <strong>formatting</strong>, <em>lists</em>, and <u>quotes</u>.</p>';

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
    protected readonly htmlContent = signal<PI_EDITOR_VALUE>(INITIAL_HTML);
    protected readonly formatMode = signal<PI_EDITOR_OUTPUT_FORMAT>(PI_EDITOR_OUTPUT_FORMAT.HTML);
    protected readonly formatValue = signal<PI_EDITOR_VALUE>(INITIAL_HTML);

    protected readonly formattedPreview = computed(() => {
        const val = this.formatValue();
        if (val === null || val === '') {
            return '(empty)';
        }
        if (isPiEditorDocument(val)) {
            return JSON.stringify(val, null, 2);
        }
        return val;
    });

    protected readonly previewLabel = computed(() =>
        this.formatMode() === PI_EDITOR_OUTPUT_FORMAT.JSON
            ? 'Structured JSON Output (IPiEditorDocument)'
            : 'Sanitized HTML Output'
    );

    private readonly _formTick = signal(0);
    protected readonly articleControl = new FormControl<PI_EDITOR_VALUE>('', {
        nonNullable: false,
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
import { PI_EDITOR_VALUE, PiEditor } from '@ng-pi/data-entry/editor';

@Component({
    selector: 'app-editor-basic',
    standalone: true,
    imports: [PiEditor],
    template: \`<pi-editor [(value)]="htmlContent" placeholder="Write rich content..." />\`,
})
export class EditorBasicComponent {
    protected readonly htmlContent = signal<PI_EDITOR_VALUE>('<h2>Release Notes</h2><p>Edit content here.</p>');
}`;

    protected readonly formatSwitcherCode = `import { Component, computed, signal } from '@angular/core';
import {
    PI_EDITOR_OUTPUT_FORMAT,
    PI_EDITOR_VALUE,
    PiEditor,
    htmlToPiEditorJson,
    isPiEditorDocument,
    piEditorJsonToHtml,
} from '@ng-pi/data-entry/editor';

@Component({
    selector: 'app-editor-format',
    standalone: true,
    imports: [PiEditor],
    template: \`
        <pi-editor [outputFormat]="formatMode()" [(value)]="content" />
        <pre>{{ preview() }}</pre>
    \`,
})
export class EditorFormatComponent {
    protected readonly formatMode = signal<PI_EDITOR_OUTPUT_FORMAT>('json');
    protected readonly content = signal<PI_EDITOR_VALUE>(
        htmlToPiEditorJson('<h2>Release Notes</h2><p>Structured JSON mode.</p>')
    );
    protected readonly preview = computed(() => {
        const val = this.content();
        return isPiEditorDocument(val) ? JSON.stringify(val, null, 2) : (val ?? '');
    });

    protected switchFormat(next: PI_EDITOR_OUTPUT_FORMAT): void {
        const current = this.content();
        this.formatMode.set(next);
        if (next === 'json' && typeof current === 'string') {
            this.content.set(htmlToPiEditorJson(current));
        } else if (next === 'html' && isPiEditorDocument(current)) {
            this.content.set(piEditorJsonToHtml(current));
        }
    }
}`;

    protected readonly formFieldCode = `import { Component } from '@angular/core';
import { FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { PI_EDITOR_VALUE, PiEditor } from '@ng-pi/data-entry/editor';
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
    protected readonly articleControl = new FormControl<PI_EDITOR_VALUE>('', {
        validators: [Validators.required],
    });
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'string | IPiEditorDocument | null', defaultValue: "''", description: 'DATA_ENTRY.EDITOR.API.VALUE' },
        { name: 'outputFormat', kind: 'input', type: "'html' | 'json'", defaultValue: "'html'", description: 'Output format emitted by value, CVA, and [formField].' },
        { name: 'placeholder', kind: 'input', type: 'string', defaultValue: "'Write something...'", description: 'DATA_ENTRY.EDITOR.API.PLACEHOLDER' },
        { name: 'disabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_ENTRY.EDITOR.API.DISABLED' },
        { name: 'readonly', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_ENTRY.EDITOR.API.READONLY' },
        { name: 'minHeight', kind: 'input', type: 'string', defaultValue: "'160px'", description: 'DATA_ENTRY.EDITOR.API.MIN_HEIGHT' },
        { name: 'maxHeight', kind: 'input', type: 'string | null', defaultValue: 'null', description: 'DATA_ENTRY.EDITOR.API.MAX_HEIGHT' },
        { name: 'status', kind: 'input', type: "'default' | 'error'", defaultValue: "'default'", description: 'DATA_ENTRY.EDITOR.API.STATUS' },
    ];

    protected setFormatMode(next: PI_EDITOR_OUTPUT_FORMAT): void {
        if (this.formatMode() === next) return;
        const current = this.formatValue();
        this.formatMode.set(next);
        if (next === PI_EDITOR_OUTPUT_FORMAT.JSON) {
            this.formatValue.set(
                typeof current === 'string'
                    ? htmlToPiEditorJson(current)
                    : (current ?? { type: 'doc', content: [] })
            );
        } else {
            this.formatValue.set(
                isPiEditorDocument(current) ? piEditorJsonToHtml(current) : (current ?? '')
            );
        }
    }

    protected injectXssPayload(): void {
        this.htmlContent.set(
            '<img src=x onerror=alert(1)><script>alert(1)</script><p style="color:red" onclick="evil()"><strong>Safe</strong> text</p><span class="pi-text-lg evil-class">Large safe text</span>'
        );
    }

    protected resetEditor(): void {
        this.htmlContent.set(INITIAL_HTML);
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
