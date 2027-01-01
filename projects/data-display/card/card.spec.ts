import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiCard, PiCardFooterDirective, PiCardHeaderDirective } from './card';

@Component({
    imports: [PiCard, PiCardHeaderDirective, PiCardFooterDirective],
    template: `
        <pi-card>
            <div piCardHeader class="custom-header">Custom Header</div>
            Card body content
            <div piCardFooter class="p-4 custom-footer">Custom Footer</div>
        </pi-card>
    `,
})
class CustomCardHostComponent {}

describe('PiCard', () => {
    let fixture: ComponentFixture<PiCard>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiCard, CustomCardHostComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(PiCard);
        fixture.componentRef.setInput('title', 'Summary');
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Summary');
    });

    it('should project custom piCardHeader and piCardFooter sections preserving consumer classes', () => {
        const hostFixture = TestBed.createComponent(CustomCardHostComponent);
        hostFixture.detectChanges();

        const header = hostFixture.nativeElement.querySelector('.pi-card-header') as HTMLElement;
        expect(header.classList.contains('pi-card-header--custom')).toBe(true);
        expect(header.querySelector('.custom-header')?.textContent).toContain('Custom Header');

        const footer = hostFixture.nativeElement.querySelector('.custom-footer') as HTMLElement;
        expect(footer).toBeTruthy();
        expect(footer.classList.contains('p-4')).toBe(true);
        expect(footer.textContent).toContain('Custom Footer');
    });
});
