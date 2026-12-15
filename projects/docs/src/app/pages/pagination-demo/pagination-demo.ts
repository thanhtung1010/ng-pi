import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PaginationComponent } from '@ng-pi/data-display/pagination';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-pagination-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PaginationComponent],
    templateUrl: './pagination-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PaginationDemoPageComponent {
    protected readonly basicPage = signal(1);
    protected readonly basicPageSize = signal(20);
    protected readonly narrowPage = signal(4);
    protected readonly narrowPageSize = signal(24);
    protected readonly simplePage = signal(2);

    protected readonly basicCode = `import { Component, signal } from '@angular/core';
import { PaginationComponent } from '@ng-pi/data-display/pagination';

@Component({
    selector: 'app-pagination-basic',
    standalone: true,
    imports: [PaginationComponent],
    template: \`
        <pi-pagination
            [(page)]="basicPage"
            [(pageSize)]="basicPageSize"
            [total]="540"
            [pageSizeOptions]="[10, 20, 24, 50, 100]"
        />
    \`,
})
export class PaginationBasicComponent {
    protected readonly basicPage = signal(1);
    protected readonly basicPageSize = signal(20);
}`;

    protected readonly sizesCode = `import { Component } from '@angular/core';
import { PaginationComponent } from '@ng-pi/data-display/pagination';

@Component({
    selector: 'app-pagination-sizes',
    standalone: true,
    imports: [PaginationComponent],
    template: \`
        <pi-pagination [page]="2" [total]="240" [pageSize]="20" size="sm" />
        <pi-pagination [page]="2" [total]="240" [pageSize]="20" size="md" showTotal />
    \`,
})
export class PaginationSizesComponent {}`;

    protected readonly responsiveSimpleCode = `import { Component, signal } from '@angular/core';
import { PaginationComponent } from '@ng-pi/data-display/pagination';

@Component({
    selector: 'app-pagination-responsive',
    standalone: true,
    imports: [PaginationComponent],
    template: \`
        <div class="max-w-lg">
            <pi-pagination [(page)]="narrowPage" [(pageSize)]="narrowPageSize" [total]="648" />
        </div>
        <pi-pagination [(page)]="simplePage" [total]="240" [pageSize]="20" simple />
    \`,
})
export class PaginationResponsiveComponent {
    protected readonly narrowPage = signal(1);
    protected readonly narrowPageSize = signal(20);
    protected readonly simplePage = signal(1);
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        {
            name: 'page',
            kind: 'model',
            type: 'number',
            defaultValue: '1',
            description: 'DATA_DISPLAY.PAGINATION.API.PAGE',
        },
        {
            name: 'pageSize',
            kind: 'model',
            type: 'number',
            defaultValue: '20',
            description: 'DATA_DISPLAY.PAGINATION.API.PAGE_SIZE',
        },
        {
            name: 'total',
            kind: 'input',
            type: 'number',
            defaultValue: '0',
            description: 'DATA_DISPLAY.PAGINATION.API.TOTAL',
        },
        {
            name: 'size',
            kind: 'input',
            type: "'sm' | 'md'",
            defaultValue: "'md'",
            description: 'DATA_DISPLAY.PAGINATION.API.SIZE',
        },
        {
            name: 'simple',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_DISPLAY.PAGINATION.API.SIMPLE',
        },
        {
            name: 'disabled',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_DISPLAY.PAGINATION.API.DISABLED',
        },
        {
            name: 'showTotal',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_DISPLAY.PAGINATION.API.SHOW_TOTAL',
        },
        {
            name: 'showSizeChanger',
            kind: 'input',
            type: 'boolean',
            defaultValue: 'false',
            description: 'DATA_DISPLAY.PAGINATION.API.SHOW_SIZE_CHANGER',
        },
        {
            name: 'pageSizeOptions',
            kind: 'input',
            type: 'ReadonlyArray<number>',
            defaultValue: '[10, 20, 50, 100]',
            description: 'DATA_DISPLAY.PAGINATION.API.PAGE_SIZE_OPTIONS',
        },
    ];
}
