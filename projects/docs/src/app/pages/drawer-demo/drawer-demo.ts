import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
import { PiPopover } from '@ng-pi/data-display/popover';
import { PiTooltip } from '@ng-pi/data-display/tooltip';
import { IPiSelectOption, PiSelect } from '@ng-pi/data-entry/select';
import { PiDrawer, PiDrawerFooterDirective } from '@ng-pi/feedback/drawer';
import { PiModal } from '@ng-pi/feedback/modal';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-drawer-demo-page',
    imports: [
        DemoCardComponent,
        ApiTableComponent,
        PiDrawer,
        PiDrawerFooterDirective,
        PiModal,
        PiSelect,
        PiPopover,
        PiTooltip,
        ButtonComponent,
        IconComponent,
        TranslatePipe,
    ],
    templateUrl: './drawer-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DrawerDemoPageComponent {
    protected readonly rightOpen = signal(false);
    protected readonly leftOpen = signal(false);
    protected readonly customOpen = signal(false);
    protected readonly nestedDrawerOpen = signal(false);
    protected readonly nestedModalOpen = signal(false);
    protected readonly nestedRole = signal<string | null>('admin');
    protected readonly nestedRoleOptions: readonly IPiSelectOption[] = [
        { value: 'admin', label: 'Administrator' },
        { value: 'editor', label: 'Editor' },
        { value: 'reviewer', label: 'Reviewer' },
        { value: 'viewer', label: 'Viewer' },
    ];

    protected readonly code = `import { Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiDrawer, PiDrawerFooterDirective } from '@ng-pi/feedback/drawer';

@Component({
    selector: 'app-drawer-example',
    standalone: true,
    imports: [PiDrawer, PiDrawerFooterDirective, ButtonComponent],
    template: \`
        <pi-drawer [(open)]="rightOpen" title="Inspect Deployment" placement="right">
            Scrollable drawer body content.
            <div piDrawerFooter class="flex justify-end gap-2">
                <button pi-button (click)="rightOpen.set(false)">Close</button>
            </div>
        </pi-drawer>
    \`,
})
export class DrawerExampleComponent {
    protected readonly rightOpen = signal(false);
}`;

    protected readonly customCode = `import { Component, signal } from '@angular/core';
import { PiDrawer } from '@ng-pi/feedback/drawer';

@Component({
    selector: 'app-drawer-custom',
    standalone: true,
    imports: [PiDrawer],
    template: \`
        <pi-drawer
            [(open)]="customOpen"
            [headerTemplate]="drawerHeaderTpl"
            [contentTemplate]="drawerBodyTpl"
            [footerTemplate]="drawerFooterTpl"
        />
    \`,
})
export class DrawerCustomComponent {
    protected readonly customOpen = signal(false);
    protected readonly nestedDrawerOpen = signal(false);
    protected readonly nestedModalOpen = signal(false);
    protected readonly nestedRole = signal<string | null>('admin');
    protected readonly nestedRoleOptions: readonly IPiSelectOption[] = [
        { value: 'admin', label: 'Administrator' },
        { value: 'editor', label: 'Editor' },
        { value: 'reviewer', label: 'Reviewer' },
        { value: 'viewer', label: 'Viewer' },
    ];
}`;

    protected readonly nestedCode = `import { Component, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiPopover } from '@ng-pi/data-display/popover';
import { PiTooltip } from '@ng-pi/data-display/tooltip';
import { IPiSelectOption, PiSelect } from '@ng-pi/data-entry/select';
import { PiDrawer } from '@ng-pi/feedback/drawer';
import { PiModal } from '@ng-pi/feedback/modal';

@Component({
    selector: 'app-nested-overlays',
    standalone: true,
    imports: [PiDrawer, PiModal, PiSelect, PiPopover, PiTooltip, ButtonComponent],
    template: \`
        <button pi-button variant="primary" (click)="drawerOpen.set(true)">Open Nested Drawer</button>

        <pi-drawer [(open)]="drawerOpen" title="Workspace Settings">
            <button pi-button variant="primary" (click)="modalOpen.set(true)">Open Modal</button>

            <pi-modal [(open)]="modalOpen" title="Assign Role" (confirmed)="modalOpen.set(false)">
                <pi-select [options]="roles" [(value)]="selectedRole" searchable clearable />
                <pi-popover title="Permissions" content="Admins can manage billing and members.">
                    <button pi-button size="sm" type="button">Inspect Permissions</button>
                </pi-popover>
                <pi-tooltip text="Changes apply immediately" placement="top">
                    <button pi-button size="sm" variant="text" type="button">Hover Info</button>
                </pi-tooltip>
            </pi-modal>
        </pi-drawer>
    \`,
})
export class NestedOverlaysComponent {
    protected readonly drawerOpen = signal(false);
    protected readonly modalOpen = signal(false);
    protected readonly selectedRole = signal<string | null>('admin');
    protected readonly roles: readonly IPiSelectOption[] = [
        { value: 'admin', label: 'Administrator' },
        { value: 'editor', label: 'Editor' },
    ];
}`;

    protected readonly imperativeCode = `import { Component, inject } from '@angular/core';
import { PiDrawerService } from '@ng-pi/feedback/drawer';

@Component({ selector: 'app-drawer-svc', template: '' })
export class DrawerSvcComponent {
    private readonly _drawer = inject(PiDrawerService);

    async openFilter(): Promise<void> {
        const ref = this._drawer.open(FilterPanelComponent, {
            title: 'Filters',
            placement: 'right',
            width: '420px',
            data: { activeTab: 'all' },
        });
        const result = await ref.afterClosed;
        console.log('Drawer result:', result);
    }
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'open', kind: 'model', type: 'boolean', defaultValue: 'false', description: 'FEEDBACK.DRAWER.API_OPEN' },
        { name: 'placement', kind: 'input', type: "'left' | 'right'", defaultValue: "'right'", description: 'FEEDBACK.DRAWER.API_PLACEMENT' },
        { name: 'width', kind: 'input', type: 'string', defaultValue: "'400px'", description: 'FEEDBACK.DRAWER.API_WIDTH' },
        { name: 'headerTemplate / contentTemplate / footerTemplate', kind: 'input', type: 'TemplateRef<unknown> | null', defaultValue: 'null', description: 'FEEDBACK.DRAWER.API_TEMPLATES' },
    ];
}
