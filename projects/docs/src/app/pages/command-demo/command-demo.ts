import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import {
    IPiCommandGroup,
    IPiCommandItem,
    PiCommand,
} from '@ng-pi/navigation/command';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-command-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, ButtonComponent, PiCommand],
    templateUrl: './command-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class CommandDemoPageComponent {
    protected readonly paletteOpen = signal(false);
    protected readonly lastCommand = signal<string>('—');

    protected readonly commandGroups: readonly IPiCommandGroup[] = [
        {
            label: 'Quick Actions',
            items: [
                { id: 'new-file', label: 'New Component', description: 'Scaffold a standalone component', icon: 'file-plus', shortcut: '⌘N' },
                { id: 'run-build', label: 'Build Workspace', description: 'Run production ng-packagr build', icon: 'hammer', shortcut: '⌘B' },
            ],
        },
        {
            label: 'Theme & Workspace',
            items: [
                { id: 'density-compact', label: 'Switch to Compact Density', icon: 'sliders-horizontal', keywords: ['spacing', 'size'] },
                { id: 'preset-pixel', label: 'Toggle Pixel Preset', icon: 'sparkles', keywords: ['retro', 'arcade'] },
            ],
        },
    ];

    protected onSelectCommand(item: IPiCommandItem): void {
        this.lastCommand.set(`${item.label} (${item.id})`);
    }

    protected readonly basicCode = `<button pi-button variant="primary" (click)="paletteOpen.set(true)">
    Open Command Palette
</button>
<pi-command
    [(open)]="paletteOpen"
    [groups]="commandGroups"
    [globalShortcut]="false"
    (itemSelect)="onSelectCommand($event)"
/>`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'open', kind: 'model', type: 'boolean', defaultValue: 'false', description: 'Controls command palette visibility.' },
        { name: 'groups', kind: 'input', type: 'readonly IPiCommandGroup[]', defaultValue: '[]', description: 'Grouped commands displayed in sections.' },
        { name: 'items', kind: 'input', type: 'readonly IPiCommandItem[]', defaultValue: '[]', description: 'Flat command items (optional group property).' },
        { name: 'globalShortcut', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Bind global Cmd+K / Ctrl+K shortcut to toggle palette.' },
        { name: 'itemSelect', kind: 'output', type: 'IPiCommandItem', defaultValue: '—', description: 'Emitted when a command is chosen.' },
    ];
}
