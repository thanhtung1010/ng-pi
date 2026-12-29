import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
    PiDescriptions,
    PiDescriptionsComponent,
    PiDescriptionsExtraDirective,
} from './descriptions';
import { PiDescriptionsItemComponent } from './descriptions-item';
import { PiDescriptionsColumn } from './descriptions.types';

@Component({
    imports: [PiDescriptionsComponent, PiDescriptionsItemComponent, PiDescriptionsExtraDirective],
    template: `
        <pi-descriptions
            title="Cluster Metadata"
            [bordered]="bordered()"
            [column]="column()"
            [layout]="layout()"
            [size]="size()"
        >
            <span piDescriptionsExtra class="extra-action">Edit</span>
            <pi-descriptions-item label="Region" icon="globe">ap-southeast-1</pi-descriptions-item>
            <pi-descriptions-item label="Status" [span]="2">
                <strong class="status-badge">Healthy</strong>
            </pi-descriptions-item>
        </pi-descriptions>
    `,
})
class DescriptionsHostComponent {
    readonly bordered = signal(true);
    readonly column = signal<PiDescriptionsColumn>({ xs: 1, sm: 2, lg: 4 });
    readonly layout = signal<'horizontal' | 'vertical'>('horizontal');
    readonly size = signal<'sm' | 'md' | 'lg'>('md');
}

describe('PiDescriptionsComponent', () => {
    let fixture: ComponentFixture<PiDescriptions>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiDescriptions, DescriptionsHostComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(PiDescriptions);
        fixture.componentRef.setInput('items', [{ label: 'Name', value: 'Pi UI' }]);
        fixture.detectChanges();
    });

    it('should create and render data-driven items', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Pi UI');
    });

    it('should project pi-descriptions-item children with responsive column custom properties and spans', () => {
        const hostFixture = TestBed.createComponent(DescriptionsHostComponent);
        hostFixture.detectChanges();
        const el: HTMLElement = hostFixture.nativeElement;

        expect(el.textContent).toContain('Cluster Metadata');
        expect(el.querySelector('.extra-action')?.textContent).toContain('Edit');
        expect(el.querySelector('.status-badge')?.textContent).toContain('Healthy');

        const grid = el.querySelector('.pi-descriptions-grid') as HTMLElement;
        expect(grid.classList.contains('pi-descriptions-grid--bordered')).toBe(true);
        expect(grid.style.getPropertyValue('--pi-desc-cols-xs')).toBe('1');
        expect(grid.style.getPropertyValue('--pi-desc-cols-sm')).toBe('2');
        expect(grid.style.getPropertyValue('--pi-desc-cols-md')).toBe('2');
        expect(grid.style.getPropertyValue('--pi-desc-cols-lg')).toBe('4');
        expect(grid.style.getPropertyValue('--pi-desc-cols-xl')).toBe('4');

        const items = el.querySelectorAll('pi-descriptions-item');
        expect(items.length).toBe(2);
        expect((items[1] as HTMLElement).style.gridColumn).toContain('span 2');

        hostFixture.componentInstance.bordered.set(false);
        hostFixture.componentInstance.layout.set('vertical');
        hostFixture.componentInstance.size.set('sm');
        hostFixture.detectChanges();

        expect(grid.classList.contains('pi-descriptions-grid--bordered')).toBe(false);
        expect(grid.classList.contains('pi-descriptions-grid--vertical')).toBe(true);
        expect(grid.classList.contains('pi-descriptions-grid--sm')).toBe(true);
    });

    it('should apply colon modifier in borderless mode only and clamp out-of-range spans', () => {
        fixture.componentRef.setInput('items', [
            { label: 'Owner', value: 'Core Team', span: 99 },
            { label: 'Tier', value: 'Production', span: 1 },
        ]);
        fixture.componentRef.setInput('colon', true);
        fixture.componentRef.setInput('bordered', false);
        fixture.detectChanges();

        const el: HTMLElement = fixture.nativeElement;
        const grid = el.querySelector('.pi-descriptions-grid') as HTMLElement;
        expect(grid.classList.contains('pi-descriptions-grid--colon')).toBe(true);

        const renderedItems = el.querySelectorAll<HTMLElement>('.pi-descriptions-item');
        expect(renderedItems[0].style.gridColumn).toContain('span 6');
        expect(renderedItems[1].style.gridColumn).toBe('');

        fixture.componentRef.setInput('bordered', true);
        fixture.detectChanges();
        expect(grid.classList.contains('pi-descriptions-grid--colon')).toBe(false);
    });
});
