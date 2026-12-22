import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { IPiTagRejectEvent, PiTagInput } from '@ng-pi/data-entry/tag-input';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-tag-input-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiTagInput],
    templateUrl: './tag-input-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class TagInputDemoPageComponent {
    protected readonly skills = signal<readonly string[]>(['Angular 21', 'Signals', 'Native CSS']);
    protected readonly emails = signal<readonly string[]>(['team@ng-pi.dev']);
    protected readonly lastReject = signal<string>('—');

    protected readonly skillsLabel = computed(() => this.skills().join(', ') || '—');

    protected readonly isEmail = (tag: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(tag);

    protected onRejected(event: IPiTagRejectEvent): void {
        this.lastReject.set(`"${event.value}" (${event.reason})`);
    }

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { IPiTagRejectEvent, PiTagInput } from '@ng-pi/data-entry/tag-input';

@Component({
    selector: 'app-tag-input-basic',
    imports: [PiTagInput],
    template: \`
        <pi-tag-input
            [(value)]="skills"
            placeholder="Type a skill and press Enter or comma..."
            clearable
            [maxTags]="8"
            (tagRejected)="onRejected($event)"
        />
    \`,
})
export class TagInputBasicComponent {
    readonly skills = signal<readonly string[]>(['Angular 21', 'Signals', 'Native CSS']);
    readonly lastReject = signal('—');

    onRejected(event: IPiTagRejectEvent): void {
        this.lastReject.set(\`"\${event.value}" (\${event.reason})\`);
    }
}`;

    protected readonly emailCode = `import { Component, signal } from '@angular/core';
import { PiTagInput } from '@ng-pi/data-entry/tag-input';

@Component({
    selector: 'app-tag-input-email',
    imports: [PiTagInput],
    template: \`
        <pi-tag-input
            [(value)]="emails"
            placeholder="Paste or type email addresses..."
            [validateTag]="isEmail"
            clearable
        />
    \`,
})
export class TagInputEmailComponent {
    readonly emails = signal<readonly string[]>(['team@ng-pi.dev']);
    readonly isEmail = (tag: string): boolean => /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(tag);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'readonly string[]', defaultValue: '[]', description: 'List of committed tag values (FormValueControl + CVA).' },
        { name: 'placeholder', kind: 'input', type: 'string', defaultValue: "'Add tag...'", description: 'Placeholder shown when no tags are present.' },
        { name: 'separators', kind: 'input', type: 'readonly string[]', defaultValue: "['Enter', ',']", description: 'Key names that commit the current draft as a tag.' },
        { name: 'addOnBlur', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Commits non-empty draft text when focus leaves the input.' },
        { name: 'allowDuplicates', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Allows duplicate tags when true; otherwise emits tagRejected(duplicate).' },
        { name: 'maxTags', kind: 'input', type: 'number | null', defaultValue: 'null', description: 'Maximum number of tags allowed.' },
        { name: 'maxTagLength', kind: 'input', type: 'number | null', defaultValue: 'null', description: 'Maximum character length per tag.' },
        { name: 'validateTag', kind: 'input', type: '((tag: string) => boolean) | null', defaultValue: 'null', description: 'Optional synchronous validator predicate for each candidate tag.' },
        { name: 'clearable', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Shows a clear-all button when tags exist.' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Control height scale.' },
        { name: 'status', kind: 'input', type: "'default' | 'error' | 'warning'", defaultValue: "'default'", description: 'Validation border status.' },
        { name: 'tagAdded / tagRemoved', kind: 'output', type: 'string', defaultValue: '—', description: 'Emitted when an individual tag is added or removed.' },
        { name: 'tagRejected', kind: 'output', type: 'IPiTagRejectEvent', defaultValue: '—', description: 'Emitted when a candidate tag fails duplicate, max-tags, max-length, or custom validation.' },
    ];
}
