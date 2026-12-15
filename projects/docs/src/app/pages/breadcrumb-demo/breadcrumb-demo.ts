import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { BreadcrumbComponent, BreadcrumbItemComponent, IBreadcrumbItem } from '@ng-pi/navigation/breadcrumb';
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

    protected readonly separatorsCode = `import { Component } from '@angular/core';
import { BreadcrumbComponent, IBreadcrumbItem } from '@ng-pi/navigation/breadcrumb';

@Component({
    selector: 'app-breadcrumb-separators',
    standalone: true,
    imports: [BreadcrumbComponent],
    template: \`
        <pi-breadcrumb [items]="basicItems" />
        <pi-breadcrumb [items]="chevronItems" separator="chevron" />
    \`,
})
export class BreadcrumbSeparatorsComponent {
    protected readonly basicItems: readonly IBreadcrumbItem[] = [
        { label: 'Home', url: '/' },
        { label: 'Components', url: '/components' },
        { label: 'Breadcrumb' },
    ];
    protected readonly chevronItems = this.basicItems;
}`;

    protected readonly iconsCode = `import { Component } from '@angular/core';
import { BreadcrumbComponent, BreadcrumbItemComponent } from '@ng-pi/navigation/breadcrumb';

@Component({
    selector: 'app-breadcrumb-icons',
    standalone: true,
    imports: [BreadcrumbComponent, BreadcrumbItemComponent],
    template: \`
        <pi-breadcrumb separator="chevron">
            <pi-breadcrumb-item label="Overview" icon="home" routerLink="/overview" />
            <span aria-hidden="true">/</span>
            <pi-breadcrumb-item label="Breadcrumb" icon="file-text" active />
        </pi-breadcrumb>
    \`,
})
export class BreadcrumbIconsComponent {}`;

    protected readonly overflowCode = `import { Component } from '@angular/core';
import { BreadcrumbComponent, IBreadcrumbItem } from '@ng-pi/navigation/breadcrumb';

@Component({
    selector: 'app-breadcrumb-overflow',
    standalone: true,
    imports: [BreadcrumbComponent],
    template: \`
        <pi-breadcrumb [items]="overflowItems" [maxItems]="3" />
        <pi-breadcrumb [items]="overflowItems" [maxItems]="3" separator="chevron" />
    \`,
})
export class BreadcrumbOverflowComponent {
    protected readonly overflowItems: readonly IBreadcrumbItem[] = [
        { label: 'Home', url: '/' },
        { label: 'Design System' },
        { label: 'Components' },
        { label: 'Navigation' },
        { label: 'Breadcrumb' },
    ];
}`;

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
