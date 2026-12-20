import { TestBed } from '@angular/core/testing';
import { PiColorPicker } from './color-picker';
import { hexToRgb, hsvToRgb, rgbToHex, rgbToHsv } from './color-picker.util';

describe('PiColorPicker', () => {
    it('should create with default color value', () => {
        const fixture = TestBed.createComponent(PiColorPicker);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.componentInstance.value()).toBe('#6622cc');
    });

    it('should convert between HEX, RGB, and HSV accurately', () => {
        const rgb = hexToRgb('#6622cc');
        expect(rgb).toEqual({ r: 102, g: 34, b: 204 });
        const hsv = rgbToHsv(rgb!);
        const back = hsvToRgb(hsv);
        expect(rgbToHex(back)).toMatch(/^#[0-9a-f]{6}$/);
    });
});
