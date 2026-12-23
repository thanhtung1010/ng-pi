import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import {
    IPiMentionOption,
    IPiMentionSelectEvent,
    PiMention,
    PiMentionOptionDirective,
} from '@ng-pi/data-entry/mention';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-mention-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiMention, PiMentionOptionDirective],
    templateUrl: './mention-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class MentionDemoPageComponent {
    private readonly _destroyRef = inject(DestroyRef);
    private _searchTimer: ReturnType<typeof setTimeout> | null = null;

    protected readonly comment = signal('Reviewing v1.5.0 with @alice ');

    constructor() {
        this._destroyRef.onDestroy(() => {
            if (this._searchTimer !== null) {
                clearTimeout(this._searchTimer);
                this._searchTimer = null;
            }
        });
    }
    protected readonly singleLine = signal('');
    protected readonly loadingDemo = signal('');
    protected readonly lastMention = signal<string>('—');
    protected readonly isLoading = signal(false);

    protected readonly people: readonly IPiMentionOption[] = [
        { value: 'alice', label: 'Alice Nguyen', description: 'Design Systems Lead', icon: 'user' },
        { value: 'bob', label: 'Bob Tran', description: 'Angular Architect', icon: 'user' },
        { value: 'charlie', label: 'Charlie Pham', description: 'Accessibility Engineer', icon: 'user', disabled: true },
        { value: 'frontend', label: 'Frontend Guild', description: 'Channel', icon: 'users' },
    ];

    protected onMentionSelect(evt: IPiMentionSelectEvent): void {
        this.lastMention.set(`${evt.prefix}${evt.option.value}`);
    }

    protected onAsyncSearch(): void {
        this.isLoading.set(true);
        if (this._searchTimer !== null) {
            clearTimeout(this._searchTimer);
        }
        this._searchTimer = setTimeout(() => {
            this._searchTimer = null;
            this.isLoading.set(false);
        }, 350);
    }

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import {
    IPiMentionOption,
    IPiMentionSelectEvent,
    PiMention,
} from '@ng-pi/data-entry/mention';

@Component({
    selector: 'app-mention-basic',
    imports: [PiMention],
    template: \`
        <pi-mention
            [(value)]="comment"
            [options]="people"
            [prefix]="['@', '#']"
            placeholder="Type @ or # to mention someone..."
            (mentionSelect)="onMentionSelect($event)"
        />
    \`,
})
export class MentionBasicComponent {
    readonly comment = signal('Reviewing v1.5.0 with @alice ');
    readonly lastMention = signal('—');
    readonly people: readonly IPiMentionOption[] = [
        { value: 'alice', label: 'Alice Nguyen', description: 'Design Systems Lead', icon: 'user' },
        { value: 'bob', label: 'Bob Tran', description: 'Angular Architect', icon: 'user' },
        { value: 'frontend', label: 'Frontend Guild', description: 'Channel', icon: 'users' },
    ];

    onMentionSelect(evt: IPiMentionSelectEvent): void {
        this.lastMention.set(\`\${evt.prefix}\${evt.option.value}\`);
    }
}`;

    protected readonly customTplCode = `import { Component, signal } from '@angular/core';
import {
    IPiMentionOption,
    PiMention,
    PiMentionOptionDirective,
} from '@ng-pi/data-entry/mention';

@Component({
    selector: 'app-mention-custom',
    imports: [PiMention, PiMentionOptionDirective],
    template: \`
        <pi-mention [(value)]="singleLine" [options]="people" [multiline]="false" size="lg">
            <ng-template piMentionOption let-opt let-prefix="prefix">
                <div class="flex items-center justify-between gap-3 w-full">
                    <span class="font-medium">{{ prefix }}{{ opt.value }}</span>
                    <span class="text-xs text-pi-text-muted">{{ opt.description }}</span>
                </div>
            </ng-template>
        </pi-mention>
    \`,
})
export class MentionCustomComponent {
    readonly singleLine = signal('');
    readonly people: readonly IPiMentionOption[] = [
        { value: 'alice', label: 'Alice Nguyen', description: 'Design Systems Lead', icon: 'user' },
        { value: 'bob', label: 'Bob Tran', description: 'Angular Architect', icon: 'user' },
    ];
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'string', defaultValue: "''", description: 'Text content with mentions (FormValueControl + CVA).' },
        { name: 'options', kind: 'input', type: 'readonly (string | IPiMentionOption)[]', defaultValue: '[]', description: 'Suggestion candidates.' },
        { name: 'prefix', kind: 'input', type: 'string | readonly string[]', defaultValue: "'@'", description: 'Trigger prefix character(s).' },
        { name: 'split', kind: 'input', type: 'string', defaultValue: "' '", description: 'Character inserted after selecting a mention.' },
        { name: 'multiline', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Render a textarea (true) or single-line input (false).' },
        { name: 'size', kind: 'input', type: "'sm' | 'md' | 'lg'", defaultValue: "'md'", description: 'Control height and text size.' },
        { name: 'loading', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Show loading spinner while fetching suggestions.' },
        { name: 'notFoundContent', kind: 'input', type: 'string', defaultValue: "'No matches found'", description: 'Empty-state text when no options match.' },
        { name: 'searchChange', kind: 'output', type: '{ prefix: string; query: string }', defaultValue: '—', description: 'Emitted when the active trigger query changes.' },
        { name: 'mentionSelect', kind: 'output', type: 'IPiMentionSelectEvent', defaultValue: '—', description: 'Emitted when a suggestion is chosen.' },
        { name: 'openChange', kind: 'output', type: 'boolean', defaultValue: '—', description: 'Emitted when the suggestion panel opens or closes.' },
    ];
}
