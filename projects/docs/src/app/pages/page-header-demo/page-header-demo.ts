import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { BreadcrumbComponent, IBreadcrumbItem } from '@ng-pi/navigation/breadcrumb';
import { ButtonComponent } from '@ng-pi/base/button';
import { PageHeaderComponent } from '@ng-pi/navigation/page-header';
import { TagComponent } from '@ng-pi/data-display/tag';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-page-header-demo-page',
    imports: [
        TranslatePipe,
        DemoCardComponent,
        ApiTableComponent,
        PageHeaderComponent,
        BreadcrumbComponent,
        ButtonComponent,
        TagComponent,
    ],
    templateUrl: './page-header-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PageHeaderDemoPageComponent {
    protected readonly backCount = signal(0);

    protected readonly breadcrumbItems: readonly IBreadcrumbItem[] = [
        { label: 'Home', icon: 'home', routerLink: '/overview' },
        { label: 'Projects' },
        { label: 'tfe-template' },
        { label: 'Settings' },
    ];

    protected readonly standardCode = `import { Component } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiTag } from '@ng-pi/data-display/tag';
import { PageHeaderComponent } from '@ng-pi/navigation/page-header';

@Component({
    selector: 'app-page-header-standard',
    standalone: true,
    imports: [PageHeaderComponent, ButtonComponent, PiTag],
    template: \`
        <pi-page-header
            showBack
            title="Design Tokens v2.4"
            subTitle="Semantic color, spacing, and typography tokens for Pi UI."
            (backClick)="onBack()"
        >
            <pi-tag piPageHeaderTags color="success">Published</pi-tag>
            <ng-container piPageHeaderExtra>
                <button pi-button size="md" type="button">Export</button>
                <button pi-button size="md" variant="primary" type="button">New Release</button>
            </ng-container>
        </pi-page-header>
    \`,
})
export class PageHeaderStandardComponent {
    protected onBack(): void {
        console.log('Back clicked');
    }
}`;

    protected readonly composedCode = `import { Component } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiTag } from '@ng-pi/data-display/tag';
import { BreadcrumbComponent, IBreadcrumbItem } from '@ng-pi/navigation/breadcrumb';
import { PageHeaderComponent } from '@ng-pi/navigation/page-header';

@Component({
    selector: 'app-page-header-composed',
    standalone: true,
    imports: [PageHeaderComponent, BreadcrumbComponent, ButtonComponent, PiTag],
    template: \`
        <pi-page-header
            showBack
            title="Workspace Settings"
            subTitle="Manage billing, member permissions, and deployment environments."
        >
            <pi-breadcrumb piPageHeaderBreadcrumb [items]="breadcrumbItems" separator="chevron" />
            <pi-tag piPageHeaderTags color="primary">Enterprise</pi-tag>
            <ng-container piPageHeaderExtra>
                <button pi-button size="md" type="button">Discard</button>
                <button pi-button size="md" variant="primary" type="button">Save Changes</button>
            </ng-container>
        </pi-page-header>
    \`,
})
export class PageHeaderComposedComponent {
    protected readonly breadcrumbItems: readonly IBreadcrumbItem[] = [
        { label: 'Home', url: '/' },
        { label: 'tfe-template' },
        { label: 'Settings' },
    ];
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'title',
            kind: 'input',
            type: 'string',
            defaultValue: "''",
            description: 'NAV_DEMO.PAGE_HEADER.API.TITLE',
        },
        {
            name: 'subTitle',
            kind: 'input',
            type: 'string',
            defaultValue: "''",
            description: 'NAV_DEMO.PAGE_HEADER.API.SUBTITLE',
        },
        {
            name: 'showBack',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'NAV_DEMO.PAGE_HEADER.API.SHOW_BACK',
        },
        {
            name: 'bordered',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'true',
            description: 'NAV_DEMO.PAGE_HEADER.API.BORDERED',
        },
        {
            name: '[piPageHeaderBreadcrumb]',
            kind: 'slot',
            type: 'ng-content',
            defaultValue: '—',
            description: 'NAV_DEMO.PAGE_HEADER.API.BREADCRUMB',
        },
        {
            name: '[piPageHeaderTags]',
            kind: 'slot',
            type: 'ng-content',
            defaultValue: '—',
            description: 'NAV_DEMO.PAGE_HEADER.API.TAGS',
        },
        {
            name: '[piPageHeaderExtra]',
            kind: 'slot',
            type: 'ng-content',
            defaultValue: '—',
            description: 'NAV_DEMO.PAGE_HEADER.API.EXTRA',
        },
        {
            name: 'backClick',
            kind: 'output',
            type: 'void',
            defaultValue: '—',
            description: 'NAV_DEMO.PAGE_HEADER.API.BACK_CLICK',
        },
    ];

    protected onBack(): void {
        this.backCount.update((n) => n + 1);
    }
}
