import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PiWatermark } from './watermark';

@Component({
    imports: [PiWatermark],
    template: `
        <pi-watermark [content]="['Confidential', 'ng-pi Internal']" [zIndex]="15">
            <div class="doc-body">Protected Document Content</div>
        </pi-watermark>
    `,
})
class WatermarkHostComponent {}

describe('PiWatermark', () => {
    it('should render projected content and mount watermark overlay layer', () => {
        const fixture = TestBed.createComponent(WatermarkHostComponent);
        fixture.detectChanges();

        expect(fixture.nativeElement.textContent).toContain('Protected Document Content');

        const layer: HTMLElement | null =
            fixture.nativeElement.querySelector('.pi-watermark-layer');
        expect(layer).toBeTruthy();
        expect(layer?.style.zIndex).toBe('15');
        expect(layer?.style.backgroundImage).toContain('data:image/svg+xml');
        expect(layer?.style.backgroundImage).toContain('Confidential');
    });

    it('should restore the watermark layer if removed while antiTamper is active', async () => {
        const fixture = TestBed.createComponent(WatermarkHostComponent);
        fixture.detectChanges();

        const layer = fixture.nativeElement.querySelector('.pi-watermark-layer') as HTMLElement;
        expect(layer).toBeTruthy();

        layer.remove();
        await Promise.resolve();

        const restored = fixture.nativeElement.querySelector('.pi-watermark-layer');
        expect(restored).toBeTruthy();
        expect(restored).not.toBe(layer);
    });
});
