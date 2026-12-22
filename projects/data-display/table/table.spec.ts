import { Component, signal, viewChild } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiTable, PiTableExpandDirective } from './table';
import {
    IPiTableColumn,
    IPiTableColumnResizeEvent,
    IPiTableExpandEvent,
    PI_TABLE_ROW_KEY,
} from './table.types';

function createPointerEvent(
    type: string,
    init: PointerEventInit = {}
): PointerEvent {
    if (typeof PointerEvent !== 'undefined') {
        return new PointerEvent(type, {
            bubbles: true,
            cancelable: true,
            pointerId: 1,
            ...init,
        });
    }
    const ev = new MouseEvent(type, { bubbles: true, cancelable: true, ...init });
    Object.defineProperty(ev, 'pointerId', { value: init.pointerId ?? 1 });
    return ev as unknown as PointerEvent;
}

@Component({
    imports: [PiTable, PiTableExpandDirective],
    template: `
        <pi-table
            #tbl
            [columns]="columns"
            [data]="data()"
            [selectable]="selectable()"
            [(expandedRowKeys)]="expandedRowKeys"
            [expandRowByClick]="expandRowByClick()"
            (expandChange)="onExpandChange($event)"
        >
            <ng-template piTableExpand let-row let-index="index">
                <div class="detail-content">Details #{{ index }}: {{ row['note'] }}</div>
            </ng-template>
        </pi-table>
    `,
})
class ExpandHostComponent {
    readonly table = viewChild.required<PiTable>('tbl');
    readonly columns: readonly IPiTableColumn[] = [
        { key: 'name', title: 'Name', fixed: 'left', width: '160px' },
        { key: 'role', title: 'Role', width: '180px' },
    ];
    readonly data = signal<readonly Record<string, unknown>[]>([
        { id: '1', name: 'Elena', role: 'Lead', note: 'Core UI owner' },
        { id: '2', name: 'Marcus', role: 'Designer', note: 'Token architect' },
    ]);
    readonly selectable = signal(true);
    readonly expandRowByClick = signal(false);
    readonly expandedRowKeys = signal<readonly PI_TABLE_ROW_KEY[]>([]);
    readonly events: IPiTableExpandEvent[] = [];

    onExpandChange(event: IPiTableExpandEvent): void {
        this.events.push(event);
    }
}

describe('PiTable', () => {
    let fixture: ComponentFixture<PiTable>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiTable, ExpandHostComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(PiTable);
        fixture.componentRef.setInput('columns', [{ key: 'name', title: 'Name' }]);
        fixture.componentRef.setInput('data', [{ id: '1', name: 'Elena' }]);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Elena');
    });

    it('should slice 5,000 rows in virtual scroll mode and update on scroll', () => {
        const rows = Array.from({ length: 5000 }, (_, i) => ({
            id: String(i + 1),
            name: `Row ${i + 1}`,
        }));

        fixture.componentRef.setInput('virtualScroll', true);
        fixture.componentRef.setInput('rowHeight', 40);
        fixture.componentRef.setInput('scrollHeight', 400);
        fixture.componentRef.setInput('virtualOverscan', 2);
        fixture.componentRef.setInput('data', rows);
        fixture.detectChanges();

        const el: HTMLElement = fixture.nativeElement;
        const initialRows = el.querySelectorAll('tr.pi-table-row');
        expect(initialRows.length).toBeGreaterThan(0);
        expect(initialRows.length).toBeLessThan(30);
        expect(el.textContent).toContain('Row 1');
        expect(el.textContent).not.toContain('Row 5000');

        const scrollEl = el.querySelector('.pi-table-scroll') as HTMLElement;
        expect(scrollEl.style.maxHeight).toBe('400px');
        expect(el.querySelector('thead.pi-table-thead--sticky')).toBeTruthy();

        scrollEl.scrollTop = 2000 * 40;
        scrollEl.dispatchEvent(new Event('scroll'));
        fixture.detectChanges();

        const scrolledRows = el.querySelectorAll('tr.pi-table-row');
        expect(scrolledRows.length).toBeLessThan(30);
        expect(el.textContent).toContain('Row 2001');
        expect(el.textContent).not.toContain('Row 1\n');
        expect(el.querySelectorAll('tr.pi-table-virtual-spacer').length).toBe(2);
    });

    it('should toggle expandable detail rows and emit expandChange', () => {
        const hostFixture = TestBed.createComponent(ExpandHostComponent);
        hostFixture.detectChanges();
        const host = hostFixture.componentInstance;
        const el: HTMLElement = hostFixture.nativeElement;

        const expandBtns = el.querySelectorAll<HTMLButtonElement>('button.pi-table-expand-btn');
        expect(expandBtns.length).toBe(2);
        expect(expandBtns[0].getAttribute('aria-expanded')).toBe('false');
        expect(el.querySelector('.pi-table-expanded-row')).toBeNull();

        // Click expand chevron
        expandBtns[0].click();
        hostFixture.detectChanges();

        expect(host.expandedRowKeys()).toEqual(['1']);
        expect(host.events.length).toBe(1);
        expect(host.events[0]).toEqual({
            row: host.data()[0],
            expanded: true,
            keys: ['1'],
        });
        expect(expandBtns[0].getAttribute('aria-expanded')).toBe('true');

        const detailTd = el.querySelector('.pi-table-expanded-td') as HTMLTableCellElement;
        expect(detailTd).toBeTruthy();
        expect(detailTd.getAttribute('colspan')).toBe('4'); // expand + select + 2 cols
        expect(detailTd.textContent).toContain('Details #0: Core UI owner');

        // expandRowByClick toggle
        host.expandRowByClick.set(true);
        hostFixture.detectChanges();
        const firstRow = el.querySelector('tr.pi-table-row') as HTMLElement;
        firstRow.click();
        hostFixture.detectChanges();

        expect(host.expandedRowKeys()).toEqual([]);
        expect(host.events[1].expanded).toBe(false);
        expect(el.querySelector('.pi-table-expanded-row')).toBeNull();
    });

    it('should resize columns with minWidth/maxWidth clamping and emit columnResize', () => {
        const emitted: IPiTableColumnResizeEvent[] = [];
        fixture.componentInstance.columnResize.subscribe((ev) => emitted.push(ev));

        fixture.componentRef.setInput('resizableColumns', true);
        fixture.componentRef.setInput('columns', [
            { key: 'name', title: 'Name', width: '160px', minWidth: 100, maxWidth: 240 },
            { key: 'role', title: 'Role', width: '120px' },
        ]);
        fixture.detectChanges();

        const handles = fixture.nativeElement.querySelectorAll(
            '.pi-table-resize-handle'
        ) as NodeListOf<HTMLElement>;
        expect(handles.length).toBe(2);

        const nameTh = handles[0].closest('th') as HTMLElement;

        // Drag far right -> clamped to maxWidth 240
        handles[0].dispatchEvent(createPointerEvent('pointerdown', { clientX: 100 }));
        handles[0].dispatchEvent(createPointerEvent('pointermove', { clientX: 400 }));
        fixture.detectChanges();
        expect(nameTh.style.width).toBe('240px');

        handles[0].dispatchEvent(createPointerEvent('pointerup', { clientX: 400 }));
        fixture.detectChanges();
        expect(emitted[0]).toEqual({ key: 'name', width: 240 });

        // Drag far left -> clamped to minWidth 100
        handles[0].dispatchEvent(createPointerEvent('pointerdown', { clientX: 240 }));
        handles[0].dispatchEvent(createPointerEvent('pointermove', { clientX: 10 }));
        fixture.detectChanges();
        expect(nameTh.style.width).toBe('100px');

        handles[0].dispatchEvent(createPointerEvent('pointerup', { clientX: 10 }));
        expect(emitted[1]).toEqual({ key: 'name', width: 100 });

        // Default minWidth of 64px when not specified
        handles[1].dispatchEvent(createPointerEvent('pointerdown', { clientX: 120 }));
        handles[1].dispatchEvent(createPointerEvent('pointermove', { clientX: -200 }));
        handles[1].dispatchEvent(createPointerEvent('pointerup', { clientX: -200 }));
        expect(emitted[2]).toEqual({ key: 'role', width: 64 });
    });

    it('should compute sticky header and cumulative pinned left/right offsets', () => {
        fixture.componentRef.setInput('stickyHeader', true);
        fixture.componentRef.setInput('selectable', true);
        fixture.componentRef.setInput('columns', [
            { key: 'id', title: 'ID', fixed: 'left', width: '80px' },
            { key: 'name', title: 'Name', fixed: 'left', width: '160px' },
            { key: 'dept', title: 'Dept', width: '200px' },
            { key: 'status', title: 'Status', fixed: 'right', width: '100px' },
            { key: 'actions', title: 'Actions', fixed: 'right', width: '120px' },
        ]);
        fixture.detectChanges();

        const el: HTMLElement = fixture.nativeElement;
        expect(el.querySelector('thead.pi-table-thead--sticky')).toBeTruthy();

        const ths = el.querySelectorAll<HTMLTableCellElement>('thead th');
        // ths: [selection, id, name, dept, status, actions]
        expect(ths[0].style.left).toBe('0px');
        expect(ths[1].style.left).toBe('48px'); // selection width
        expect(ths[2].style.left).toBe('128px'); // 48 + 80
        expect(ths[4].style.right).toBe('120px'); // actions width
        expect(ths[5].style.right).toBe('0px');
    });

    it('should exportCsv with RFC 4180 escaping, BOM, onlySelected, and custom columns', () => {
        fixture.componentRef.setInput('columns', [
            { key: 'name', title: 'Name' },
            { key: 'note', title: 'Note, "Detail"' },
            { key: 'city', title: 'City' },
        ]);
        fixture.componentRef.setInput('data', [
            { id: '1', name: 'Nguyễn Văn A', note: 'Hello, "World"', city: 'Hà Nội' },
            { id: '2', name: 'Bob', note: 'Line 1\nLine 2', city: 'Đà Nẵng' },
        ]);
        fixture.detectChanges();

        const fullCsv = fixture.componentInstance.exportCsv();
        expect(fullCsv.startsWith('\uFEFF')).toBe(true);
        expect(fullCsv).toBe(
            '\uFEFF' +
                [
                    'Name,"Note, ""Detail""",City',
                    'Nguyễn Văn A,"Hello, ""World""",Hà Nội',
                    'Bob,"Line 1\nLine 2",Đà Nẵng',
                ].join('\r\n')
        );

        // Without BOM, custom columns, and headers disabled
        const customCsv = fixture.componentInstance.exportCsv({
            includeBom: false,
            includeHeaders: false,
            columns: ['city', 'name'],
        });
        expect(customCsv.startsWith('\uFEFF')).toBe(false);
        expect(customCsv).toBe(['Hà Nội,Nguyễn Văn A', 'Đà Nẵng,Bob'].join('\r\n'));

        // onlySelected
        fixture.componentInstance.selectedKeys.set(['2']);
        const selectedCsv = fixture.componentInstance.exportCsv({
            includeBom: false,
            onlySelected: true,
        });
        expect(selectedCsv).toBe(
            ['Name,"Note, ""Detail""",City', 'Bob,"Line 1\nLine 2",Đà Nẵng'].join('\r\n')
        );
    });

    it('should neutralize CSV formula injection payloads by default and allow opting out', () => {
        fixture.componentRef.setInput('columns', [
            { key: 'label', title: 'Label' },
            { key: 'payload', title: 'Payload' },
        ]);
        fixture.componentRef.setInput('data', [
            { id: '1', label: 'cmd', payload: "=CMD|' /C calc'!A0" },
            { id: '2', label: 'plus', payload: '+1+1' },
            { id: '3', label: 'minus', payload: '-2' },
            { id: '4', label: 'at', payload: '@SUM(A1:A2)' },
            { id: '5', label: 'ws', payload: '  =HYPERLINK("https://evil.test")' },
            { id: '6', label: 'tab', payload: '\t=1+2' },
        ]);
        fixture.detectChanges();

        const safeCsv = fixture.componentInstance.exportCsv({ includeBom: false });
        expect(safeCsv).toBe(
            [
                'Label,Payload',
                `cmd,'=CMD|' /C calc'!A0`,
                `plus,'+1+1`,
                `minus,'-2`,
                `at,'@SUM(A1:A2)`,
                `ws,"'  =HYPERLINK(""https://evil.test"")"`,
                `tab,'\t=1+2`,
            ].join('\r\n')
        );

        const rawCsv = fixture.componentInstance.exportCsv({
            includeBom: false,
            sanitizeFormulas: false,
        });
        expect(rawCsv).toContain("cmd,=CMD|' /C calc'!A0");
    });

    it('should reject prototype pollution keys in setFilter', () => {
        fixture.componentInstance.setFilter('__proto__', { polluted: true });
        fixture.componentInstance.setFilter('constructor', 'evil');
        fixture.componentInstance.setFilter('prototype', 'evil');
        fixture.componentInstance.setFilter('status', 'active');

        expect(fixture.componentInstance.filters()).toEqual({ status: 'active' });
        expect(({} as Record<string, unknown>)['polluted']).toBeUndefined();
    });
});
