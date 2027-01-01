import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PiCarousel } from './carousel';
import { PiCarouselSlide } from './carousel-slide';

@Component({
    imports: [PiCarousel, PiCarouselSlide],
    template: `
        <pi-carousel [(activeIndex)]="index" [loop]="loop()">
            <pi-carousel-slide>Slide One</pi-carousel-slide>
            <pi-carousel-slide>Slide Two</pi-carousel-slide>
            <pi-carousel-slide>Slide Three</pi-carousel-slide>
        </pi-carousel>
    `,
})
class CarouselHostComponent {
    readonly index = signal(0);
    readonly loop = signal(true);
}

describe('PiCarousel', () => {
    it('should render slides and navigate with next/prev buttons and dots', () => {
        const fixture = TestBed.createComponent(CarouselHostComponent);
        fixture.detectChanges();

        const slides: NodeListOf<HTMLElement> =
            fixture.nativeElement.querySelectorAll('pi-carousel-slide');
        expect(slides.length).toBe(3);
        expect(slides[0].classList.contains('pi-carousel-slide--active')).toBe(true);

        const nextBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
            '.pi-carousel-arrow--next'
        );
        nextBtn.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.index()).toBe(1);
        expect(slides[1].classList.contains('pi-carousel-slide--active')).toBe(true);

        const dots: NodeListOf<HTMLButtonElement> =
            fixture.nativeElement.querySelectorAll('.pi-carousel-dot');
        expect(dots.length).toBe(3);
        dots[2].click();
        fixture.detectChanges();
        expect(fixture.componentInstance.index()).toBe(2);

        // Loops back to 0 on next
        nextBtn.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.index()).toBe(0);
    });

    it('should support keyboard navigation and non-looping boundaries', () => {
        const fixture = TestBed.createComponent(CarouselHostComponent);
        fixture.componentInstance.loop.set(false);
        fixture.detectChanges();

        const region: HTMLElement = fixture.nativeElement.querySelector('.pi-carousel');
        const prevBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
            '.pi-carousel-arrow--prev'
        );
        expect(prevBtn.disabled).toBe(true);

        region.dispatchEvent(new KeyboardEvent('keydown', { key: 'End' }));
        fixture.detectChanges();
        expect(fixture.componentInstance.index()).toBe(2);

        region.dispatchEvent(new KeyboardEvent('keydown', { key: 'Home' }));
        fixture.detectChanges();
        expect(fixture.componentInstance.index()).toBe(0);
    });

    it('should bind default and custom transitionDuration and easing CSS custom properties', () => {
        const fixture = TestBed.createComponent(PiCarousel);
        fixture.detectChanges();

        const section = fixture.nativeElement.querySelector('.pi-carousel') as HTMLElement;
        expect(section.style.getPropertyValue('--pi-carousel-duration')).toBe('450ms');
        expect(section.style.getPropertyValue('--pi-carousel-easing')).toBe(
            'cubic-bezier(0.22, 1, 0.36, 1)'
        );

        fixture.componentRef.setInput('transitionDuration', 700);
        fixture.componentRef.setInput('easing', 'ease-in-out');
        fixture.detectChanges();

        expect(section.style.getPropertyValue('--pi-carousel-duration')).toBe('700ms');
        expect(section.style.getPropertyValue('--pi-carousel-easing')).toBe('ease-in-out');

        fixture.componentRef.setInput('transitionDuration', '0.6s');
        fixture.detectChanges();
        expect(section.style.getPropertyValue('--pi-carousel-duration')).toBe('0.6s');
    });
});
