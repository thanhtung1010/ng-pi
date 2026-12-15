import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IPiDropdownItem, PiDropdown } from '@ng-pi/navigation/dropdown';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-dropdown-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiDropdown, ButtonComponent],
    templateUrl: './dropdown-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DropdownDemoPageComponent {
    protected readonly lastSelected = signal('None');

    protected readonly items: readonly IPiDropdownItem[] = [
        { key: 'edit', label: 'Edit item', icon: 'file-text', shortcut: '⌘E' },
        { key: 'copy', label: 'Duplicate', icon: 'copy', shortcut: '⌘D' },
        { key: 'share', label: 'Share', disabled: true, shortcut: '⌘S' },
        { key: 'delete', label: 'Delete', danger: true, dividerBefore: true, shortcut: '⌫' },
    ];

    protected readonly code = `import { Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IPiDropdownItem, PiDropdown } from '@ng-pi/navigation/dropdown';

@Component({
    selector: 'app-dropdown-example',
    standalone: true,
    imports: [PiDropdown, ButtonComponent],
    template: \`
        <pi-dropdown [items]="items" (itemSelect)="lastSelected.set(\$event.label)">
            <button pi-button type="button">Actions</button>
        </pi-dropdown>
    \`,
})
export class DropdownExampleComponent {
    protected readonly lastSelected = signal('None');
    protected readonly items: readonly IPiDropdownItem[] = [
        { key: 'edit', label: 'Edit item', icon: 'file-text', shortcut: '⌘E' },
        { key: 'copy', label: 'Duplicate', icon: 'copy', shortcut: '⌘D' },
        { key: 'share', label: 'Share', disabled: true, shortcut: '⌘S' },
        { key: 'delete', label: 'Delete', danger: true, dividerBefore: true, shortcut: '⌫' },
    ];
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'items', kind: 'input', type: 'readonly IPiDropdownItem[]', defaultValue: '[]', description: 'NAV_DEMO.DROPDOWN.API.ITEMS' },
        { name: 'placement', kind: 'input', type: 'PI_OVERLAY_PLACEMENT', defaultValue: "'bottom-start'", description: 'NAV_DEMO.DROPDOWN.API.PLACEMENT' },
        { name: 'itemSelect', kind: 'output', type: 'IPiDropdownItem', defaultValue: '—', description: 'NAV_DEMO.DROPDOWN.API.ITEM_SELECT' },
    ];
}
