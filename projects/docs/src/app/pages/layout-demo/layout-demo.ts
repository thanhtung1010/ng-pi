import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import {
    ContentComponent,
    FooterComponent,
    HeaderComponent,
    LayoutComponent,
    SiderComponent,
} from '@ng-pi/base/layout';
import { IconComponent } from '@ng-pi/base/icon';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-layout-demo-page',
    imports: [
        TranslatePipe,
        DemoCardComponent,
        ApiTableComponent,
        LayoutComponent,
        HeaderComponent,
        SiderComponent,
        ContentComponent,
        FooterComponent,
        ButtonComponent,
        IconComponent,
    ],
    templateUrl: './layout-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class LayoutDemoPageComponent {
    protected readonly siderCollapsed = signal(false);

    protected readonly siderStatusLabel = computed(() =>
        this.siderCollapsed() ? '[collapsed]="true" · 64px' : '[collapsed]="false" · 200px'
    );

    protected readonly toggleButtonLabel = computed(() =>
        this.siderCollapsed() ? 'Expand Sider' : 'Collapse Sider'
    );

    protected readonly siderLabelClasses = computed(() =>
        this.siderCollapsed()
            ? 'whitespace-nowrap pr-2.5 transition-opacity duration-100 ease-in opacity-0 pointer-events-none'
            : 'whitespace-nowrap pr-2.5 transition-opacity duration-200 delay-75 ease-out opacity-100'
    );

    protected readonly classicCode = `import { Component } from '@angular/core';
import { ContentComponent, FooterComponent, HeaderComponent, LayoutComponent, SiderComponent } from '@ng-pi/base/layout';

@Component({
    selector: 'app-layout-classic',
    standalone: true,
    imports: [LayoutComponent, HeaderComponent, SiderComponent, ContentComponent, FooterComponent],
    template: \`
        <pi-layout>
            <pi-header>Header</pi-header>
            <pi-layout>
                <pi-sider [width]="240">Sider</pi-sider>
                <pi-content>Content</pi-content>
            </pi-layout>
            <pi-footer>Footer</pi-footer>
        </pi-layout>
    \`,
})
export class LayoutClassicComponent {}`;

    protected readonly collapsibleCode = `import { Component, signal } from '@angular/core';
import { ContentComponent, FooterComponent, HeaderComponent, LayoutComponent, SiderComponent } from '@ng-pi/base/layout';

@Component({
    selector: 'app-layout-collapsible',
    standalone: true,
    imports: [LayoutComponent, HeaderComponent, SiderComponent, ContentComponent, FooterComponent],
    template: \`
        <pi-layout>
            <pi-sider collapsible [(collapsed)]="siderCollapsed" [width]="200" [collapsedWidth]="64">
                Navigation Items
            </pi-sider>
            <pi-layout>
                <pi-header>App Header</pi-header>
                <pi-content>Main Workspace</pi-content>
                <pi-footer>Footer</pi-footer>
            </pi-layout>
        </pi-layout>
    \`,
})
export class LayoutCollapsibleComponent {
    protected readonly siderCollapsed = signal(false);
}`;

    protected readonly nestedCode = `import { Component } from '@angular/core';
import { ContentComponent, FooterComponent, HeaderComponent, LayoutComponent, SiderComponent } from '@ng-pi/base/layout';

@Component({
    selector: 'app-layout-nested',
    standalone: true,
    imports: [LayoutComponent, HeaderComponent, SiderComponent, ContentComponent, FooterComponent],
    template: \`
        <pi-layout>
            <pi-header>Outer Header</pi-header>
            <pi-layout>
                <pi-sider [width]="160">Left Sider</pi-sider>
                <pi-layout>
                    <pi-layout>
                        <pi-content>Nested pi-content</pi-content>
                        <pi-sider [width]="160">Right Sider</pi-sider>
                    </pi-layout>
                    <pi-footer>Nested pi-footer</pi-footer>
                </pi-layout>
            </pi-layout>
        </pi-layout>
    \`,
})
export class LayoutNestedComponent {}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'pi-layout',
            kind: 'slot',
            type: 'hasSider?: boolean',
            defaultValue: 'auto',
            description: 'BASE.LAYOUT.API.LAYOUT',
        },
        {
            name: 'pi-header',
            kind: 'slot',
            type: 'height?: number | string',
            defaultValue: '56',
            description: 'BASE.LAYOUT.API.HEADER',
        },
        {
            name: 'pi-sider',
            kind: 'slot',
            type: 'width / collapsedWidth',
            defaultValue: '240 / 64',
            description: 'BASE.LAYOUT.API.SIDER',
        },
        {
            name: 'collapsed',
            kind: 'model',
            type: 'boolean',
            defaultValue: 'false',
            description: 'BASE.LAYOUT.API.COLLAPSED',
        },
        {
            name: 'collapsible',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'BASE.LAYOUT.API.COLLAPSIBLE',
        },
        {
            name: 'breakpoint',
            kind: 'input',
            type: "'xs' | 'sm' | 'md' | 'lg' | 'xl'",
            defaultValue: 'undefined',
            description: 'BASE.LAYOUT.API.BREAKPOINT',
        },
        {
            name: 'pi-content / footer',
            kind: 'slot',
            type: 'semantic containers',
            defaultValue: '—',
            description: 'BASE.LAYOUT.API.CONTENT_FOOTER',
        },
    ];

    protected onToggleSider(): void {
        this.siderCollapsed.update((val) => !val);
    }
}
