import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { BreadcrumbComponent, BreadcrumbItemComponent, IBreadcrumbItem } from '@pi/navigation/breadcrumb';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-breadcrumb-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, BreadcrumbComponent, BreadcrumbItemComponent],
    templateUrl: './breadcrumb-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BreadcrumbDemoPageComponent {
    protected readonly lastClicked = signal<string | null>(null);

    protected readonly basicItems: readonly IBreadcrumbItem[] = [
        { label: 'Home' },
        { label: 'Products' },
        { label: 'Electronics' },
        { label: 'Wireless Headphones' },
    ];

    protected readonly chevronItems: readonly IBreadcrumbItem[] = [
        { label: 'Dashboard' },
        { label: 'Workspace' },
        { label: 'Design System' },
        { label: 'Navigation' },
    ];

    protected readonly iconItems: readonly IBreadcrumbItem[] = [
        { label: 'Home', icon: 'home' },
        { label: 'Projects', icon: 'folder' },
        { label: 'UI Library', icon: 'layers' },
        { label: 'Breadcrumb', icon: 'file-text' },
    ];

    protected readonly overflowItems: readonly IBreadcrumbItem[] = [
        { label: 'Home', icon: 'home' },
        { label: 'Organization' },
        { label: 'Design System' },
        { label: 'Components' },
        { label: 'Navigation' },
        { label: 'Breadcrumb' },
    ];

    protected readonly separatorsHtml = `<pi-breadcrumb [items]="basicItems" />
<pi-breadcrumb [items]="chevronItems" separator="chevron" />`;

    protected readonly iconsHtml = `<pi-breadcrumb [items]="iconItems" separator="chevron" />

<!-- Declarative composition -->
<pi-breadcrumb separator="chevron">
    <pi-breadcrumb-item label="Overview" icon="home" routerLink="/overview" />
    <span aria-hidden="true" class="text-pi-text-disabled">/</span>
    <pi-breadcrumb-item label="Breadcrumb" icon="file-text" active />
</pi-breadcrumb>`;

    protected readonly overflowHtml = `<pi-breadcrumb [items]="overflowItems" [maxItems]="3" />
<pi-breadcrumb [items]="overflowItems" [maxItems]="3" separator="chevron" />`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'items',
            kind: 'input',
            type: 'ReadonlyArray<IBreadcrumbItem>',
            defaultValue: '[]',
            description: 'NAV_DEMO.BREADCRUMB.API.ITEMS',
        },
        {
            name: 'separator',
            kind: 'input',
            type: "'/' | 'chevron' | string",
            defaultValue: "'/'",
            description: 'NAV_DEMO.BREADCRUMB.API.SEPARATOR',
        },
        {
            name: 'maxItems',
            kind: 'input',
            type: 'number | undefined',
            defaultValue: 'undefined',
            description: 'NAV_DEMO.BREADCRUMB.API.MAX_ITEMS',
        },
        {
            name: 'ariaLabel',
            kind: 'input',
            type: 'string',
            defaultValue: "'Breadcrumb'",
            description: 'NAV_DEMO.BREADCRUMB.API.ARIA_LABEL',
        },
        {
            name: 'itemClick',
            kind: 'output',
            type: 'IBreadcrumbItem',
            defaultValue: '—',
            description: 'NAV_DEMO.BREADCRUMB.API.ITEM_CLICK',
        },
    ];

    protected onItemClick(item: IBreadcrumbItem): void {
        this.lastClicked.set(item.label);
    }
}
