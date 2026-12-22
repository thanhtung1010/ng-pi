import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { PiRate } from './rate';

describe('PiRate', () => {
    it('should create with 5 default pi-icon stars', () => {
        const fixture = TestBed.createComponent(PiRate);
        fixture.detectChanges();
        const items = fixture.nativeElement.querySelectorAll('.pi-rate-item');
        expect(items.length).toBe(5);
        expect(fixture.nativeElement.querySelectorAll('pi-icon').length).toBe(10);
    });

    it('should update value on click and support allowClear', () => {
        const fixture = TestBed.createComponent(PiRate);
        const changed: number[] = [];
        fixture.componentInstance.registerOnChange((val) => changed.push(val));
        fixture.detectChanges();

        const items: NodeListOf<HTMLElement> =
            fixture.nativeElement.querySelectorAll('.pi-rate-item');
        items[3].click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe(4);
        expect(changed).toEqual([4]);

        items[3].click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe(0);
        expect(changed).toEqual([4, 0]);
    });

    it('should support allowHalf backward compatibility and keyboard stepping', () => {
        const fixture = TestBed.createComponent(PiRate);
        fixture.componentRef.setInput('allowHalf', true);
        fixture.detectChanges();

        const items: NodeListOf<HTMLElement> =
            fixture.nativeElement.querySelectorAll('.pi-rate-item');
        vi.spyOn(items[2], 'getBoundingClientRect').mockReturnValue({
            left: 0,
            width: 20,
            top: 0,
            right: 20,
            bottom: 20,
            height: 20,
            x: 0,
            y: 0,
            toJSON: () => ({}),
        });

        items[2].dispatchEvent(new MouseEvent('click', { clientX: 6, bubbles: true }));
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

    it('should support 0.25 step precision and set CSS --pi-rate-fill', () => {
        const fixture = TestBed.createComponent(PiRate);
        fixture.componentRef.setInput('step', 0.25);
        fixture.detectChanges();

        const items: NodeListOf<HTMLElement> =
            fixture.nativeElement.querySelectorAll('.pi-rate-item');
        vi.spyOn(items[1], 'getBoundingClientRect').mockReturnValue({
            left: 0,
            width: 40,
            top: 0,
            right: 40,
            bottom: 40,
            height: 40,
            x: 0,
            y: 0,
            toJSON: () => ({}),
        });

        // 10 / 40 = 0.25
        items[1].dispatchEvent(new MouseEvent('click', { clientX: 10, bubbles: true }));
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe(1.25);
        expect(items[1].style.getPropertyValue('--pi-rate-fill')).toBe('0.25');

        const slider: HTMLElement = fixture.nativeElement.querySelector('[role="slider"]');
        slider.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe(1.5);
        expect(slider.getAttribute('aria-valuenow')).toBe('1.5');
    });

    it('should ignore interactions when disabled', () => {
        const fixture = TestBed.createComponent(PiRate);
        fixture.componentInstance.setDisabledState(true);
        fixture.detectChanges();

        const items: NodeListOf<HTMLElement> =
            fixture.nativeElement.querySelectorAll('.pi-rate-item');
        items[2].click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe(0);
    });
});
