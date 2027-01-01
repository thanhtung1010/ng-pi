import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiModal } from './modal';

describe('PiModal', () => {
    let fixture: ComponentFixture<PiModal>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiModal],
        }).compileComponents();

        fixture = TestBed.createComponent(PiModal);
        fixture.componentRef.setInput('title', 'Confirm');
        fixture.componentRef.setInput('open', true);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Confirm');
    });

    it('should close on backdrop click when maskClosable is true and stay open when false', () => {
        fixture.componentRef.setInput('maskClosable', false);
        fixture.detectChanges();

        const backdrop = fixture.nativeElement.querySelector('.pi-modal-backdrop') as HTMLElement;
        backdrop.dispatchEvent(new Event('pointerdown', { bubbles: true }));
        fixture.detectChanges();
        expect(fixture.componentInstance.open()).toBe(true);

        fixture.componentRef.setInput('maskClosable', true);
        fixture.detectChanges();

        backdrop.dispatchEvent(new Event('pointerdown', { bubbles: true }));
        fixture.detectChanges();
        expect(fixture.componentInstance.open()).toBe(false);
    });
});
