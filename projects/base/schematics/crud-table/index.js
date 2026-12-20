'use strict';

function toDashCase(input) {
    return String(input || 'item')
        .trim()
        .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .toLowerCase();
}

function toPascalCase(dash) {
    return dash
        .split('-')
        .filter(Boolean)
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join('');
}

/**
 * Angular CLI `ng g @ng-pi/base:crud-table <name>` schematic.
 * Generates a standalone Signal-based CRUD table component powered by
 * `PiTable`, `PiModal`, `PiForm`, `PiFormField`, `InputComponent`, and `ButtonComponent`.
 */
function crudTable(options) {
    return (tree, context) => {
        const dashName = toDashCase(options.name);
        const className = `${toPascalCase(dashName)}CrudTableComponent`;
        const basePath = (options.path || 'src/app').replace(/\/+$/, '');
        const dir = `${basePath}/${dashName}-crud-table`;
        const useVirtual = options.virtualScroll !== false;

        const tsPath = `${dir}/${dashName}-crud-table.ts`;
        const htmlPath = `${dir}/${dashName}-crud-table.html`;

        const tsSource = `import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiTable, type IPiTableColumn } from '@ng-pi/data-display/table';
import { PiForm, PiFormField } from '@ng-pi/data-entry/form';
import { InputComponent } from '@ng-pi/data-entry/input';
import { PiModal } from '@ng-pi/feedback/modal';

export interface I${toPascalCase(dashName)}Record {
    readonly id: string;
    readonly name: string;
    readonly status: string;
    readonly [key: string]: unknown;
}

@Component({
    selector: 'app-${dashName}-crud-table',
    imports: [ButtonComponent, PiTable, PiModal, PiForm, PiFormField, InputComponent],
    templateUrl: './${dashName}-crud-table.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ${className} {
    readonly columns: readonly IPiTableColumn[] = [
        { key: 'id', title: 'ID', width: '96px', sortable: true },
        { key: 'name', title: 'Name', sortable: true },
        { key: 'status', title: 'Status', width: '140px' },
    ];

    readonly records = signal<readonly I${toPascalCase(dashName)}Record[]>([
        { id: '1', name: 'Sample ${toPascalCase(dashName)} 1', status: 'Active' },
        { id: '2', name: 'Sample ${toPascalCase(dashName)} 2', status: 'Draft' },
    ]);

    readonly search = signal('');
    readonly modalOpen = signal(false);
    readonly draftName = signal('');
    readonly draftStatus = signal('Active');

    readonly filteredRecords = computed(() => {
        const q = this.search().trim().toLowerCase();
        if (!q) return this.records();
        return this.records().filter(
            (row) => row.name.toLowerCase().includes(q) || row.status.toLowerCase().includes(q)
        );
    });

    openCreateModal(): void {
        this.draftName.set('');
        this.draftStatus.set('Active');
        this.modalOpen.set(true);
    }

    saveRecord(): void {
        const name = this.draftName().trim();
        if (!name) return;
        const nextId = String(this.records().length + 1);
        this.records.update((rows) => [
            ...rows,
            { id: nextId, name, status: this.draftStatus().trim() || 'Active' },
        ]);
        this.modalOpen.set(false);
    }
}
`;

        const htmlSource = `<section class="pi-crud-shell">
    <div class="pi-crud-toolbar">
        <pi-input
            placeholder="Filter ${dashName}..."
            [value]="search()"
            (valueChange)="search.set($event)"
        />
        <button type="button" pi-button variant="primary" (click)="openCreateModal()">
            Add ${toPascalCase(dashName)}
        </button>
    </div>

    <pi-table
        [columns]="columns"
        [data]="filteredRecords()"
        [sort]="true"
        [virtualScroll]="${useVirtual}"
        [showPagination]="true"
    />

    <pi-modal
        [(open)]="modalOpen"
        title="Create ${toPascalCase(dashName)}"
        confirmText="Save"
        (confirmed)="saveRecord()"
    >
        <pi-form>
            <pi-form-field label="Name" [required]="true">
                <pi-input
                    placeholder="Enter name"
                    [value]="draftName()"
                    (valueChange)="draftName.set($event)"
                />
            </pi-form-field>
            <pi-form-field label="Status">
                <pi-input
                    placeholder="Active"
                    [value]="draftStatus()"
                    (valueChange)="draftStatus.set($event)"
                />
            </pi-form-field>
        </pi-form>
    </pi-modal>
</section>
`;

        if (tree.exists(tsPath)) {
            tree.overwrite(tsPath, tsSource);
        } else {
            tree.create(tsPath, tsSource);
        }

        if (tree.exists(htmlPath)) {
            tree.overwrite(htmlPath, htmlSource);
        } else {
            tree.create(htmlPath, htmlSource);
        }

        context.logger.info(`Generated ${className} at ${dir}`);
        return tree;
    };
}

exports.crudTable = crudTable;
