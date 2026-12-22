import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import {
    IPiCommandGroup,
    IPiCommandItem,
    PiCommand,
    PiCommandService,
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
    private readonly _commandService = inject(PiCommandService);
    private readonly _destroyRef = inject(DestroyRef);

    protected readonly paletteOpen = signal(false);
    protected readonly lastCommand = signal<string>('—');
    protected readonly serviceLog = signal<string>('—');

    constructor() {
        const unregister = this._commandService.registerGroup('docs-service-demo', {
            label: 'Imperative Service Commands',
            items: [
                {
                    id: 'svc-refresh',
                    label: 'Sync Workspace Cache',
                    description: 'Registered via PiCommandService.registerGroup()',
                    icon: 'refresh-cw',
                    action: () => this.serviceLog.set('Sync Workspace Cache executed'),
                },
                {
                    id: 'svc-copy',
                    label: 'Copy Release Notes',
                    description: 'Executes inline action() callback automatically',
                    icon: 'copy',
                    action: () => this.serviceLog.set('Copy Release Notes executed'),
                },
            ],
        });
        this._destroyRef.onDestroy(unregister);
    }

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

    protected onOpenViaService(): void {
        this._commandService.open();
    }

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IPiCommandGroup, IPiCommandItem, PiCommand } from '@ng-pi/navigation/command';

@Component({
    selector: 'app-command-basic',
    imports: [ButtonComponent, PiCommand],
    template: \`
        <button pi-button variant="primary" (click)="paletteOpen.set(true)">
            Open Command Palette
        </button>
        <pi-command
            [(open)]="paletteOpen"
            [groups]="commandGroups"
            [globalShortcut]="false"
            (itemSelect)="onSelectCommand($event)"
        />
    \`,
})
export class CommandBasicComponent {
    readonly paletteOpen = signal(false);
    readonly lastCommand = signal('—');
    readonly commandGroups: readonly IPiCommandGroup[] = [
        {
            label: 'Quick Actions',
            items: [
                { id: 'new-file', label: 'New Component', icon: 'file-plus', shortcut: '⌘N' },
                { id: 'run-build', label: 'Build Workspace', icon: 'hammer', shortcut: '⌘B' },
            ],
        },
    ];

    onSelectCommand(item: IPiCommandItem): void {
        this.lastCommand.set(\`\${item.label} (\${item.id})\`);
    }
}`;

    protected readonly serviceCode = `import { Component, DestroyRef, inject, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiCommand, PiCommandService } from '@ng-pi/navigation/command';

@Component({
    selector: 'app-command-service',
    imports: [ButtonComponent, PiCommand],
    template: \`
        <button pi-button (click)="commandService.open()">Open via Service</button>
        <pi-command useService [globalShortcut]="false" />
    \`,
})
export class CommandServiceComponent {
    protected readonly commandService = inject(PiCommandService);
    private readonly destroyRef = inject(DestroyRef);
    readonly serviceLog = signal('—');

    constructor() {
        const unregister = this.commandService.registerGroup('workspace', {
            label: 'Workspace',
            items: [
                {
                    id: 'sync',
                    label: 'Sync Workspace Cache',
                    icon: 'refresh-cw',
                    action: () => this.serviceLog.set('Sync Workspace Cache executed'),
                },
            ],
        });
        this.destroyRef.onDestroy(unregister);
    }
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'open', kind: 'model', type: 'boolean', defaultValue: 'false', description: 'Controls command palette visibility.' },
        { name: 'groups', kind: 'input', type: 'readonly IPiCommandGroup[]', defaultValue: '[]', description: 'Grouped commands displayed in sections.' },
        { name: 'items', kind: 'input', type: 'readonly IPiCommandItem[]', defaultValue: '[]', description: 'Flat command items (optional group and action() callback).' },
        { name: 'useService', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Syncs open state, query, and dynamic registrations with root PiCommandService.' },
        { name: 'globalShortcut', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Bind global Cmd+K / Ctrl+K shortcut to toggle palette.' },
        { name: 'clearOnClose', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'Clear search query automatically when the palette closes.' },
        { name: 'itemSelect', kind: 'output', type: 'IPiCommandItem', defaultValue: '—', description: 'Emitted when a command is chosen.' },
        { name: 'PiCommandService', kind: 'method', type: 'open / close / toggle / registerGroup / registerItems', defaultValue: 'root', description: 'Signal-backed imperative command registry with automatic disposer functions.' },
    ];
}
