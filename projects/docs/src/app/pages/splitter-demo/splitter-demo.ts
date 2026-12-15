import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { SplitterComponent, SplitterPanelComponent } from '@ng-pi/base/splitter';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-splitter-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, SplitterComponent, SplitterPanelComponent],
    templateUrl: './splitter-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class SplitterDemoPageComponent {
    protected readonly horizontalSizes = signal<readonly number[]>([40, 60]);

    protected readonly horizontalReadout = computed(() => {
        const s = this.horizontalSizes();
        const a = Math.round(s[0] ?? 40);
        const b = Math.round(s[1] ?? 60);
        return `${a}% · ${b}%`;
    });

    protected readonly basicCode = `import { Component } from '@angular/core';
import { SplitterComponent, SplitterPanelComponent } from '@ng-pi/base/splitter';

@Component({
    selector: 'app-splitter-basic',
    standalone: true,
    imports: [SplitterComponent, SplitterPanelComponent],
    template: \`
        <pi-splitter layout="horizontal" (resize)="onHorizontalResize($event)">
            <pi-splitter-panel [size]="40" [min]="20">Pane A</pi-splitter-panel>
            <pi-splitter-panel [size]="60" [min]="20">Pane B</pi-splitter-panel>
        </pi-splitter>
    \`,
})
export class SplitterBasicComponent {
    protected onHorizontalResize(sizes: readonly number[]): void {
        console.log('Sizes:', sizes);
    }
}`;

    protected readonly nestedCode = `import { Component } from '@angular/core';
import { SplitterComponent, SplitterPanelComponent } from '@ng-pi/base/splitter';

@Component({
    selector: 'app-splitter-nested',
    standalone: true,
    imports: [SplitterComponent, SplitterPanelComponent],
    template: \`
        <pi-splitter layout="horizontal">
            <pi-splitter-panel [size]="30" min="160px" max="320px">Explorer</pi-splitter-panel>
            <pi-splitter-panel [size]="70">
                <pi-splitter layout="vertical">
                    <pi-splitter-panel [size]="62">Editor</pi-splitter-panel>
                    <pi-splitter-panel [size]="38" min="72px">Terminal</pi-splitter-panel>
                </pi-splitter>
            </pi-splitter-panel>
        </pi-splitter>
    \`,
})
export class SplitterNestedComponent {}`;

    protected readonly collapsibleCode = `import { Component } from '@angular/core';
import { SplitterComponent, SplitterPanelComponent } from '@ng-pi/base/splitter';

@Component({
    selector: 'app-splitter-collapsible',
    standalone: true,
    imports: [SplitterComponent, SplitterPanelComponent],
    template: \`
        <pi-splitter layout="horizontal">
            <pi-splitter-panel [size]="35" collapsible>Sidebar</pi-splitter-panel>
            <pi-splitter-panel [size]="65" collapsible>Workspace</pi-splitter-panel>
        </pi-splitter>
    \`,
})
export class SplitterCollapsibleComponent {}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'layout',
            kind: 'input',
            type: "'horizontal' | 'vertical'",
            defaultValue: "'horizontal'",
            description: 'BASE.SPLITTER.API.LAYOUT',
        },
        {
            name: 'size',
            kind: 'model',
            type: 'number | string | undefined',
            defaultValue: 'auto',
            description: 'BASE.SPLITTER.API.SIZE',
        },
        {
            name: 'min / max',
            kind: 'input',
            type: 'number | string | undefined',
            defaultValue: 'undefined',
            description: 'BASE.SPLITTER.API.MIN_MAX',
        },
        {
            name: 'collapsible',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'BASE.SPLITTER.API.COLLAPSIBLE',
        },
        {
            name: 'resizable',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'true',
            description: 'BASE.SPLITTER.API.RESIZABLE',
        },
        {
            name: 'resize / resizeEnd',
            kind: 'output',
            type: 'readonly number[]',
            defaultValue: '—',
            description: 'BASE.SPLITTER.API.RESIZE',
        },
    ];

    protected onHorizontalResize(sizes: readonly number[]): void {
        this.horizontalSizes.set(sizes);
    }
}
