import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { IPiAutocompleteOption, PiAutocomplete } from '@ng-pi/data-entry/autocomplete';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-autocomplete-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiAutocomplete],
    templateUrl: './autocomplete-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AutocompleteDemoPageComponent {
    protected readonly framework = signal('');
    protected readonly lastSelected = signal<string | null>(null);
    protected readonly emailQuery = signal('');

    protected readonly frameworkOptions: readonly IPiAutocompleteOption[] = [
        { value: 'Angular', label: 'Angular 22 (Signals)' },
        { value: 'TypeScript', label: 'TypeScript 5.8' },
        { value: 'Tailwind', label: 'Tailwind CSS v4' },
        { value: 'Cloudflare', label: 'Cloudflare Workers' },
    ];

    protected readonly emailSuggestions = signal<readonly string[]>([
        'team@ng-pi.tfe.id.vn',
        'support@ng-pi.tfe.id.vn',
        'hello@angular.dev',
    ]);

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { IPiAutocompleteOption, PiAutocomplete } from '@ng-pi/data-entry/autocomplete';

@Component({
    selector: 'app-autocomplete-demo',
    imports: [PiAutocomplete],
    template: \`
        <pi-autocomplete
            [(value)]="framework"
            [options]="options"
            [minLength]="2"
            clearable
            placeholder="Type at least 2 characters (e.g. an, ty)..."
            (optionSelected)="onSelect($event)"
        />
    \`,
})
export class AutocompleteDemoComponent {
    readonly framework = signal('');
    readonly lastSelected = signal<string | null>(null);
    readonly options = ['Angular', 'TypeScript', 'Tailwind', 'Cloudflare'];

    onSelect(opt: IPiAutocompleteOption): void {
        this.lastSelected.set(opt.value);
    }
}`;

    protected onFrameworkSelected(option: IPiAutocompleteOption): void {
        this.lastSelected.set(option.value);
    }

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'string', defaultValue: "''", description: 'Two-way bound free-text input value (FormValueControl + CVA).' },
        { name: 'options', kind: 'input', type: 'readonly (string | IPiAutocompleteOption)[]', defaultValue: '[]', description: 'Suggestion list rendered in the dropdown.' },
        { name: 'minLength', kind: 'input', type: 'number', defaultValue: '1', description: 'Minimum trimmed query length required before opening suggestions (0 opens on focus).' },
        { name: 'filterOptions', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Automatically filters options by current input text.' },
        { name: 'loading', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Shows a loading spinner during async remote queries.' },
        { name: 'clearable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Shows a clear button when non-empty.' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Control height on the 4px scale (32px, 36px, 40px).' },
        { name: 'status', kind: 'input', type: "'default' | 'error' | 'warning'", defaultValue: "'default'", description: 'Validation status color state.' },
        { name: 'optionTemplate', kind: 'input', type: 'TemplateRef<{ $implicit: IPiAutocompleteOption }>', defaultValue: 'null', description: 'Custom template for rendering suggestion rows.' },
        { name: 'searchChange', kind: 'output', type: 'string', defaultValue: '—', description: 'Emitted on text input for async suggestion fetching.' },
        { name: 'optionSelected', kind: 'output', type: 'IPiAutocompleteOption', defaultValue: '—', description: 'Emitted when a suggestion is selected.' },
    ];
}
