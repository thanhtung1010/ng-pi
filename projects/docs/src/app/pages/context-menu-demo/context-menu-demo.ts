import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import {
    IPiContextMenuItem,
    IPiContextMenuSelectEvent,
    PiContextMenuDirective,
    PiContextMenuService,
} from '@ng-pi/navigation/context-menu';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-context-menu-demo-page',
    imports: [DemoCardComponent, ApiTableComponent, PiContextMenuDirective, ButtonComponent],
    templateUrl: './context-menu-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class ContextMenuDemoPageComponent {
    private readonly _contextMenu = inject(PiContextMenuService);

    protected readonly lastAction = signal<string>('—');
    protected readonly lastData = signal<string>('—');

    protected readonly menuItems: readonly IPiContextMenuItem[] = [
        { key: 'copy', label: 'Copy', icon: 'copy', shortcut: 'Ctrl+C' },
        { key: 'paste', label: 'Paste', icon: 'clipboard', shortcut: 'Ctrl+V', disabled: true },
        { key: 'div-1', divider: true },
        {
            key: 'share',
            label: 'Share',
            icon: 'share-2',
            children: [
                { key: 'copy-link', label: 'Copy link', icon: 'link' },
                { key: 'send-email', label: 'Email team', icon: 'mail' },
                {
                    key: 'export',
                    label: 'Export as',
                    icon: 'download',
                    children: [
                        { key: 'export-json', label: 'JSON' },
                        { key: 'export-csv', label: 'CSV' },
                    ],
                },
            ],
        },
        { key: 'div-2', divider: true },
        { key: 'delete', label: 'Delete item', icon: 'trash-2', danger: true, shortcut: 'Del' },
    ];

    protected readonly sampleRows = [
        { id: 'DOC-101', name: 'Design System Spec' },
        { id: 'DOC-102', name: 'Angular v21 Migration Plan' },
        { id: 'DOC-103', name: 'Release Checklist' },
    ] as const;

    protected onItemSelect(event: IPiContextMenuSelectEvent): void {
        this.lastAction.set(event.item.label ?? event.item.key);
        this.lastData.set(event.data ? JSON.stringify(event.data) : '—');
    }

    protected openProgrammatic(event: MouseEvent): void {
        const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
        this._contextMenu.openAt(rect.left, rect.bottom + 6, this.menuItems, {
            data: { source: 'PiContextMenuService' },
            onSelect: (evt) => this.onItemSelect(evt),
        });
    }

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import {
    IPiContextMenuItem,
    IPiContextMenuSelectEvent,
    PiContextMenuDirective,
} from '@ng-pi/navigation/context-menu';

@Component({
    selector: 'app-context-menu-basic',
    imports: [PiContextMenuDirective],
    template: \`
        <div
            [piContextMenu]="menuItems"
            [piContextMenuData]="{ id: 'canvas-1' }"
            (itemSelect)="onItemSelect($event)"
        >
            Right-click anywhere here or press Shift+F10
        </div>
    \`,
})
export class ContextMenuBasicComponent {
    readonly lastAction = signal('—');
    readonly menuItems: readonly IPiContextMenuItem[] = [
        { key: 'copy', label: 'Copy', icon: 'copy', shortcut: 'Ctrl+C' },
        { key: 'div-1', divider: true },
        { key: 'delete', label: 'Delete item', icon: 'trash-2', danger: true, shortcut: 'Del' },
    ];

    onItemSelect(event: IPiContextMenuSelectEvent): void {
        this.lastAction.set(event.item.label ?? event.item.key);
    }
}`;

    protected readonly serviceCode = `import { Component, inject, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import {
    IPiContextMenuItem,
    PiContextMenuService,
} from '@ng-pi/navigation/context-menu';

@Component({
    selector: 'app-context-menu-service',
    imports: [ButtonComponent],
    template: \`
        <button pi-button (click)="openProgrammatic($event)">Open Context Menu</button>
    \`,
})
export class ContextMenuServiceComponent {
    private readonly contextMenu = inject(PiContextMenuService);
    readonly lastAction = signal('—');
    readonly menuItems: readonly IPiContextMenuItem[] = [
        { key: 'copy', label: 'Copy', icon: 'copy' },
        { key: 'delete', label: 'Delete', icon: 'trash-2', danger: true },
    ];

    openProgrammatic(event: MouseEvent): void {
        const rect = (event.currentTarget as HTMLElement).getBoundingClientRect();
        this.contextMenu.openAt(rect.left, rect.bottom + 6, this.menuItems, {
            data: { source: 'PiContextMenuService' },
            onSelect: (evt) => this.lastAction.set(evt.item.label ?? evt.item.key),
        });
    }
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'piContextMenu', kind: 'input', type: 'readonly IPiContextMenuItem[]', defaultValue: 'required', description: 'Menu items including dividers, shortcuts, danger items, and nested children.' },
        { name: 'piContextMenuDisabled', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'Disable opening the context menu.' },
        { name: 'piContextMenuData', kind: 'input', type: 'unknown', defaultValue: 'undefined', description: 'Contextual payload emitted with itemSelect.' },
        { name: 'itemSelect', kind: 'output', type: '{ item: IPiContextMenuItem; data?: unknown }', defaultValue: '—', description: 'Emitted when a menu item is selected.' },
        { name: 'openChange', kind: 'output', type: 'boolean', defaultValue: '—', description: 'Emitted when the menu opens or closes.' },
    ];
}
