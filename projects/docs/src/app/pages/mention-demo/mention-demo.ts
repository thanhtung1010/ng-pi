import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import {
    IPiMentionOption,
    IPiMentionSelectEvent,
    PiMention,
} from '@ng-pi/data-entry/mention';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-mention-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiMention],
    templateUrl: './mention-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class MentionDemoPageComponent {
    protected readonly comment = signal('Reviewing v1.5.0 with @alice ');
    protected readonly lastMention = signal<string>('—');

    protected readonly people: readonly IPiMentionOption[] = [
        { value: 'alice', label: 'Alice Nguyen', description: 'Design Systems Lead', icon: 'user' },
        { value: 'bob', label: 'Bob Tran', description: 'Angular Architect', icon: 'user' },
        { value: 'charlie', label: 'Charlie Pham', description: 'Accessibility Engineer', icon: 'user' },
        { value: 'frontend', label: 'Frontend Guild', description: 'Channel', icon: 'users' },
    ];

    protected onMentionSelect(evt: IPiMentionSelectEvent): void {
        this.lastMention.set(`${evt.prefix}${evt.option.value}`);
    }

    protected readonly basicCode = `<pi-mention
    [(value)]="comment"
    [options]="people"
    [prefix]="['@', '#']"
    placeholder="Type @ or # to mention someone..."
    (mentionSelect)="onMentionSelect($event)"
/>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'model', type: 'string', defaultValue: "''", description: 'Text content with mentions (FormValueControl + CVA).' },
        { name: 'options', kind: 'input', type: 'readonly (string | IPiMentionOption)[]', defaultValue: '[]', description: 'Suggestion candidates.' },
        { name: 'prefix', kind: 'input', type: 'string | readonly string[]', defaultValue: "'@'", description: 'Trigger prefix character(s).' },
        { name: 'multiline', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Render a textarea (true) or single-line input (false).' },
        { name: 'mentionSelect', kind: 'output', type: 'IPiMentionSelectEvent', defaultValue: '—', description: 'Emitted when a suggestion is chosen.' },
    ];
}
