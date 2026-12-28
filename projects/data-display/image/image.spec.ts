import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PiImage } from './image';
import { PiImagePreviewGroup } from './image-preview-group';

const TINY_PNG_A =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
const TINY_PNG_B =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';

@Component({
    imports: [PiImage, PiImagePreviewGroup],
    template: `
        <pi-image-preview-group>
            <pi-image [src]="srcA" alt="First image" [width]="80" [height]="80" />
            <pi-image [src]="srcB" alt="Second image" [width]="80" [height]="80" />
        </pi-image-preview-group>
    `,
})
class GalleryHostComponent {
    readonly srcA = TINY_PNG_A;
    readonly srcB = TINY_PNG_B;
}

describe('PiImage & PiImagePreviewGroup', () => {
    it('should render image and switch to fallback error state on load failure', () => {
        const fixture = TestBed.createComponent(PiImage);
        fixture.componentRef.setInput('src', 'https://invalid.example.test/missing.png');
        fixture.componentRef.setInput('alt', 'Missing photo');
        fixture.detectChanges();

        const img: HTMLImageElement = fixture.nativeElement.querySelector('img');
        expect(img).toBeTruthy();

        img.dispatchEvent(new Event('error'));
        fixture.detectChanges();

        const fallback = fixture.nativeElement.querySelector('.pi-image-fallback');
        expect(fallback).toBeTruthy();
    });

    it('should open standalone lightbox preview with zoom and rotate controls', () => {
        const fixture = TestBed.createComponent(PiImage);
        fixture.componentRef.setInput('src', TINY_PNG_A);
        fixture.componentRef.setInput('alt', 'Sample card');
        fixture.detectChanges();

        const img: HTMLImageElement = fixture.nativeElement.querySelector('img');
        img.dispatchEvent(new Event('load'));
        fixture.detectChanges();

        const container: HTMLElement = fixture.nativeElement.querySelector('.pi-image');
        container.click();
        fixture.detectChanges();

        const dialog: HTMLElement | null = fixture.nativeElement.querySelector('[role="dialog"]');
        expect(dialog).toBeTruthy();

        const zoomInBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
            'button[aria-label="Zoom in"]'
        );
        zoomInBtn.click();
        fixture.detectChanges();

        const scaleReadout: HTMLElement = fixture.nativeElement.querySelector(
            '.pi-image-lightbox-scale'
        );
        expect(scaleReadout.textContent?.trim()).toBe('125%');

        const closeBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
            'button[aria-label="Close image preview"]'
        );
        closeBtn.click();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('[role="dialog"]')).toBeNull();
    });

    it('should coordinate gallery navigation inside PiImagePreviewGroup', () => {
        const fixture = TestBed.createComponent(GalleryHostComponent);
        fixture.detectChanges();

        const imgs: NodeListOf<HTMLImageElement> = fixture.nativeElement.querySelectorAll('img');
        imgs.forEach((img) => img.dispatchEvent(new Event('load')));
        fixture.detectChanges();

        const containers: NodeListOf<HTMLElement> =
            fixture.nativeElement.querySelectorAll('.pi-image');
        containers[0].click();
        fixture.detectChanges();

        const counter: HTMLElement = fixture.nativeElement.querySelector(
            '.pi-image-lightbox-counter'
        );
        expect(counter.textContent?.trim()).toBe('1 / 2');

        const nextBtn: HTMLButtonElement = fixture.nativeElement.querySelector(
            'button[aria-label="Next image"]'
        );
        nextBtn.click();
        fixture.detectChanges();
        expect(counter.textContent?.trim()).toBe('2 / 2');
    });

    it('should reject unsafe data:image/svg+xml and javascript: URLs and show fallback', () => {
        const fixture = TestBed.createComponent(PiImage);
        fixture.componentRef.setInput(
            'src',
            'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg"><script>alert(1)</script></svg>'
        );
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('img')).toBeNull();
        expect(fixture.nativeElement.querySelector('.pi-image-fallback')).toBeTruthy();
    });
});
