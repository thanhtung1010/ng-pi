import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IPiMenuItem, PiMenu } from '@ng-pi/navigation/menu';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-menu-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiMenu, ButtonComponent],
    templateUrl: './menu-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MenuDemoPageComponent {
    protected readonly selectedKey = signal('overview');
    protected readonly collapsed = signal(false);

    protected readonly items: readonly IPiMenuItem[] = [
        { key: 'overview', label: 'Overview', icon: 'home' },
        {
            key: 'components',
            label: 'Components',
            icon: 'layers',
            children: [
                { key: 'buttons', label: 'Buttons' },
                { key: 'navigation', label: 'Navigation' },
            ],
        },
        { key: 'files', label: 'Assets', icon: 'folder', badge: '4' },
    ];

    protected readonly code = `import { Component, signal } from '@angular/core';
import { IPiMenuItem, PiMenu } from '@ng-pi/navigation/menu';

@Component({
    selector: 'app-menu-example',
    standalone: true,
    imports: [PiMenu],
    template: \`
        <pi-menu [items]="items" mode="horizontal" [(selectedKey)]="selectedKey" />
        <pi-menu [items]="items" [collapsed]="collapsed()" [(selectedKey)]="selectedKey" />
    \`,
})
export class MenuExampleComponent {
    protected readonly selectedKey = signal('overview');
    protected readonly collapsed = signal(false);
    protected readonly items: readonly IPiMenuItem[] = [
        { key: 'overview', label: 'Overview', icon: 'home' },
        {
            key: 'components',
            label: 'Components',
            icon: 'layers',
            children: [
                { key: 'buttons', label: 'Buttons' },
                { key: 'navigation', label: 'Navigation' },
            ],
        },
        { key: 'files', label: 'Assets', icon: 'folder', badge: '4' },
    ];
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'items', kind: 'input', type: 'readonly IPiMenuItem[]', defaultValue: '[]', description: 'NAV_DEMO.MENU.API.ITEMS' },
        { name: 'mode', kind: 'input', type: "'vertical' | 'horizontal' | 'inline'", defaultValue: "'vertical'", description: 'NAV_DEMO.MENU.API.MODE' },
        { name: 'collapsed', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'NAV_DEMO.MENU.API.COLLAPSED' },
        { name: 'selectedKey', kind: 'model', type: 'string', defaultValue: "''", description: 'NAV_DEMO.MENU.API.SELECTED_KEY' },
        { name: 'expandedKeys', kind: 'model', type: 'readonly string[]', defaultValue: '[]', description: 'Expanded submenu item keys (auto-expands active child parent).' },
    ];
}
