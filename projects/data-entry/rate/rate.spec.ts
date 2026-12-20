import { TestBed } from '@angular/core/testing';
import { PiRate } from './rate';

describe('PiRate', () => {
    it('should create with 5 default stars', () => {
        const fixture = TestBed.createComponent(PiRate);
        fixture.detectChanges();
        const items = fixture.nativeElement.querySelectorAll('.pi-rate-item');
        expect(items.length).toBe(5);
    });

    it('should update value on click and support allowClear', () => {
        const fixture = TestBed.createComponent(PiRate);
        const changed: number[] = [];
        fixture.componentInstance.registerOnChange((val) => changed.push(val));
        fixture.detectChanges();

        const fullTargets: NodeListOf<HTMLElement> =
            fixture.nativeElement.querySelectorAll('.pi-rate-full');
        fullTargets[3].click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe(4);
        expect(changed).toEqual([4]);

        // Clicking same star clears back to 0 when allowClear is true
        fullTargets[3].click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe(0);
        expect(changed).toEqual([4, 0]);
    });

    it('should support allowHalf selection and keyboard navigation', () => {
        const fixture = TestBed.createComponent(PiRate);
        fixture.componentRef.setInput('allowHalf', true);
        fixture.detectChanges();

        const halfTargets: NodeListOf<HTMLElement> =
            fixture.nativeElement.querySelectorAll('.pi-rate-half--first');
        expect(halfTargets.length).toBe(5);

        halfTargets[2].click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe(2.5);

        const slider: HTMLElement = fixture.nativeElement.querySelector('[role="slider"]');
        slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe(3);

        slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe(5);

        slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe(0);
    });

    it('should ignore interactions when disabled', () => {
        const fixture = TestBed.createComponent(PiRate);
        fixture.componentInstance.setDisabledState(true);
        fixture.detectChanges();

        const fullTargets: NodeListOf<HTMLElement> =
            fixture.nativeElement.querySelectorAll('.pi-rate-full');
        fullTargets[2].click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe(0);
    });
});
