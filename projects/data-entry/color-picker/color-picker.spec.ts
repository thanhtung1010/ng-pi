import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, disabled as formDisabled, form, required } from '@angular/forms/signals';
import { PiOverlayService } from '@ng-pi/base/overlay';
import { PiColorPicker } from './color-picker';
import {
    clamp,
    formatColor,
    hexToRgb,
    hsvToRgb,
    parseColorString,
    parseHsvString,
    rgbToHex,
    rgbToHsv,
} from './color-picker.util';

function getTrigger(fixture: ComponentFixture<unknown>): HTMLButtonElement {
    return fixture.nativeElement.querySelector('.pi-color-picker-trigger') as HTMLButtonElement;
}

function getPanel(fixture: ComponentFixture<unknown>): HTMLElement | null {
    return fixture.nativeElement.querySelector('.pi-color-picker-panel');
}

function dispatchInput(inputEl: HTMLInputElement, value: string): void {
    inputEl.value = value;
    inputEl.dispatchEvent(new Event('input', { bubbles: true }));
}

function createPointerEvent(type: string, clientX: number, clientY: number): PointerEvent {
    const event = new MouseEvent(type, {
        bubbles: true,
        cancelable: true,
        clientX,
        clientY,
    });
    Object.defineProperty(event, 'pointerId', { value: 1 });
    return event as unknown as PointerEvent;
}

@Component({
    imports: [ReactiveFormsModule, PiColorPicker],
    template: `<pi-color-picker [formControl]="ctrl" clearable />`,
})
class ColorReactiveFormHost {
    readonly ctrl = new FormControl<string>('#2563eb', { nonNullable: true });
}

@Component({
    imports: [FormField, PiColorPicker],
    template: `<pi-color-picker [formField]="colorForm.color" clearable />`,
})
class ColorSignalFormHost {
    readonly isDisabled = signal(false);
    readonly model = signal({ color: '#6622cc' });
    readonly colorForm = form(this.model, (schema) => {
        required(schema.color);
        formDisabled(schema.color, { when: () => this.isDisabled() });
    });
}

describe('color-picker.util', () => {
    it('should clamp numbers and guard NaN', () => {
        expect(clamp(50, 0, 100)).toBe(50);
        expect(clamp(-10, 0, 100)).toBe(0);
        expect(clamp(150, 0, 100)).toBe(100);
        expect(clamp(Number.NaN, 0, 100)).toBe(0);
    });

    it('should convert 3-digit, 6-digit, uppercase, and invalid hex strings', () => {
        expect(hexToRgb('#6622cc')).toEqual({ r: 102, g: 34, b: 204 });
        expect(hexToRgb('6622CC')).toEqual({ r: 102, g: 34, b: 204 });
        expect(hexToRgb('#f0a')).toEqual({ r: 255, g: 0, b: 170 });
        expect(hexToRgb(' 0f8 ')).toEqual({ r: 0, g: 255, b: 136 });
        expect(hexToRgb('#000')).toEqual({ r: 0, g: 0, b: 0 });
        expect(hexToRgb('#fff')).toEqual({ r: 255, g: 255, b: 255 });
        expect(hexToRgb('')).toBeNull();
        expect(hexToRgb('#12')).toBeNull();
        expect(hexToRgb('#1234')).toBeNull();
        expect(hexToRgb('#1234567')).toBeNull();
        expect(hexToRgb('#gggggg')).toBeNull();
    });

    it('should convert grayscale, black, white, and primary colors between RGB and HSV', () => {
        // Black
        expect(rgbToHsv({ r: 0, g: 0, b: 0 })).toEqual({ h: 0, s: 0, v: 0 });
        expect(hsvToRgb({ h: 240, s: 0, v: 0 })).toEqual({ r: 0, g: 0, b: 0 });

        // White
        expect(rgbToHsv({ r: 255, g: 255, b: 255 })).toEqual({ h: 0, s: 0, v: 100 });
        expect(hsvToRgb({ h: 120, s: 0, v: 100 })).toEqual({ r: 255, g: 255, b: 255 });

        // Mid-gray
        expect(rgbToHsv({ r: 128, g: 128, b: 128 })).toEqual({ h: 0, s: 0, v: 50 });
        expect(hsvToRgb({ h: 0, s: 0, v: 50 })).toEqual({ r: 128, g: 128, b: 128 });

        // Primaries & hue wrap
        expect(rgbToHsv({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 100, v: 100 });
        expect(rgbToHsv({ r: 0, g: 255, b: 0 })).toEqual({ h: 120, s: 100, v: 100 });
        expect(rgbToHsv({ r: 0, g: 0, b: 255 })).toEqual({ h: 240, s: 100, v: 100 });
        expect(rgbToHsv({ r: 255, g: 0, b: 1 }).h).toBe(0);
        expect(hsvToRgb({ h: 360, s: 100, v: 100 })).toEqual({ r: 255, g: 0, b: 0 });
        expect(hsvToRgb({ h: -60, s: 100, v: 100 })).toEqual({ r: 255, g: 0, b: 255 });
    });

    it('should strictly parse HEX, RGB, RGBA, and HSV strings and reject malformed inputs', () => {
        expect(parseColorString('#0f0')).toEqual({ r: 0, g: 255, b: 0 });
        expect(parseColorString('rgb(16, 185, 129)')).toEqual({ r: 16, g: 185, b: 129 });
        expect(parseColorString('rgba(16, 185, 129, 0.5)')).toEqual({ r: 16, g: 185, b: 129 });
        expect(parseColorString('hsv(120, 100%, 100%)')).toEqual({ r: 0, g: 255, b: 0 });
        expect(parseHsvString('hsv(200, 0%, 100%)')).toEqual({ h: 200, s: 0, v: 100 });

        expect(parseColorString('rgb(10, 20, 30')).toBeNull();
        expect(parseColorString('rgb(10, 20, 30) trailing')).toBeNull();
        expect(parseColorString('hsv(10, -5%, 50%)')).toBeNull();
        expect(parseColorString('not-a-color')).toBeNull();
        expect(parseColorString('')).toBeNull();
    });

    it('should format color strings for hex, rgb, and hsv', () => {
        const rgb = { r: 102, g: 34, b: 204 };
        const hsv = { h: 264, s: 83, v: 80 };
        expect(formatColor(rgb, hsv, 'hex')).toBe('#6622cc');
        expect(formatColor(rgb, hsv, 'rgb')).toBe('rgb(102, 34, 204)');
        expect(formatColor(rgb, hsv, 'hsv')).toBe('hsv(264, 83%, 80%)');
        expect(rgbToHex({ r: -5, g: 260, b: 15.6 })).toBe('#00ff10');
    });
});

describe('PiColorPicker', () => {
    it('should create with default #6622cc without rounding drift', () => {
        const fixture = TestBed.createComponent(PiColorPicker);
        fixture.detectChanges();

        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.componentInstance.value()).toBe('#6622cc');
        expect(getTrigger(fixture).textContent).toContain('#6622cc');

        // Open and verify default preset #6622cc is marked active
        getTrigger(fixture).click();
        fixture.detectChanges();
        const firstPreset = fixture.nativeElement.querySelector(
            '.pi-color-picker-preset'
        ) as HTMLButtonElement;
        expect(firstPreset.classList.contains('pi-color-picker-preset--active')).toBe(true);
    });

    it('should switch between HEX, RGB, and HSV formats accurately', () => {
        const fixture = TestBed.createComponent(PiColorPicker);
        const changeSpy = vi.fn();
        fixture.componentInstance.colorChange.subscribe(changeSpy);
        fixture.detectChanges();

        getTrigger(fixture).click();
        fixture.detectChanges();

        const tabs = Array.from(
            fixture.nativeElement.querySelectorAll('.pi-color-picker-format-btn')
        ) as HTMLButtonElement[];
        expect(tabs.map((t) => t.textContent?.trim())).toEqual(['HEX', 'RGB', 'HSV']);

        // Switch to RGB — must preserve exact (102, 34, 204) without rounding drift
        tabs[1].click();
        fixture.detectChanges();
        expect(fixture.componentInstance.format()).toBe('rgb');
        expect(fixture.componentInstance.value()).toBe('rgb(102, 34, 204)');
        expect(changeSpy).toHaveBeenLastCalledWith('rgb(102, 34, 204)');

        // Switch to HSV
        tabs[2].click();
        fixture.detectChanges();
        expect(fixture.componentInstance.format()).toBe('hsv');
        expect(fixture.componentInstance.value()).toBe('hsv(264, 83%, 80%)');

        // Switch back to HEX
        tabs[0].click();
        fixture.detectChanges();
        expect(fixture.componentInstance.format()).toBe('hex');
        expect(fixture.componentInstance.value()).toBe('#6622cc');
    });

    it('should select preset swatches and update active indicator', () => {
        const fixture = TestBed.createComponent(PiColorPicker);
        const changeSpy = vi.fn();
        fixture.componentRef.setInput('presets', ['#f00', '#059669', '#6622cc']);
        fixture.componentInstance.colorChange.subscribe(changeSpy);
        fixture.detectChanges();

        getTrigger(fixture).click();
        fixture.detectChanges();

        const swatches = Array.from(
            fixture.nativeElement.querySelectorAll('.pi-color-picker-preset')
        ) as HTMLButtonElement[];
        swatches[0].click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe('#ff0000');
        expect(changeSpy).toHaveBeenCalledWith('#ff0000');
        expect(swatches[0].classList.contains('pi-color-picker-preset--active')).toBe(true);
        expect(swatches[2].classList.contains('pi-color-picker-preset--active')).toBe(false);
    });

    it('should update color via manual HEX, RGB, and HSV inputs without hijacking typing', () => {
        const fixture = TestBed.createComponent(PiColorPicker);
        fixture.detectChanges();

        getTrigger(fixture).click();
        fixture.detectChanges();

        const hexInput = fixture.nativeElement.querySelector(
            '.pi-color-picker-text-input'
        ) as HTMLInputElement;

        // 3-digit hex updates value immediately while letting user keep typing a 6-digit hex
        dispatchInput(hexInput, '#123');
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('#112233');
        expect(hexInput.value).toBe('#123');

        // Continuing to 6-digit hex commits exact #123456
        dispatchInput(hexInput, '#123456');
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('#123456');

        // Invalid text does not corrupt value and reverts on blur
        dispatchInput(hexInput, 'invalid-color');
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('#123456');
        hexInput.dispatchEvent(new Event('blur'));
        fixture.detectChanges();
        expect(hexInput.value).toBe('#123456');

        // RGB channel editing preserves exact channel values and clamps bounds
        const tabs = Array.from(
            fixture.nativeElement.querySelectorAll('.pi-color-picker-format-btn')
        ) as HTMLButtonElement[];
        tabs[1].click();
        fixture.detectChanges();
        const rgbInputs = Array.from(
            fixture.nativeElement.querySelectorAll('.pi-color-picker-channel input')
        ) as HTMLInputElement[];
        dispatchInput(rgbInputs[0], '102');
        dispatchInput(rgbInputs[1], '34');
        dispatchInput(rgbInputs[2], '204');
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('rgb(102, 34, 204)');

        dispatchInput(rgbInputs[0], '999');
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('rgb(255, 34, 204)');

        // HSV channel editing
        tabs[2].click();
        fixture.detectChanges();
        const hsvInputs = Array.from(
            fixture.nativeElement.querySelectorAll('.pi-color-picker-channel input')
        ) as HTMLInputElement[];
        dispatchInput(hsvInputs[0], '120');
        dispatchInput(hsvInputs[1], '100');
        dispatchInput(hsvInputs[2], '100');
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('hsv(120, 100%, 100%)');
    });

    it('should update saturation/value via 2D pad pointer drag and hue via slider', () => {
        const fixture = TestBed.createComponent(PiColorPicker);
        fixture.detectChanges();

        getTrigger(fixture).click();
        fixture.detectChanges();

        const hueSlider = fixture.nativeElement.querySelector(
            '.pi-color-picker-hue-slider'
        ) as HTMLInputElement;
        dispatchInput(hueSlider, '0');
        fixture.detectChanges();

        const padEl = fixture.nativeElement.querySelector('.pi-color-picker-pad') as HTMLElement;
        vi.spyOn(padEl, 'getBoundingClientRect').mockReturnValue({
            left: 0,
            top: 0,
            width: 200,
            height: 100,
            right: 200,
            bottom: 100,
            x: 0,
            y: 0,
            toJSON: () => ({}),
        } as DOMRect);

        // Top-right corner => s=100, v=100, h=0 => #ff0000
        padEl.dispatchEvent(createPointerEvent('pointerdown', 200, 0));
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('#ff0000');

        // Drag to bottom-left => s=0, v=0 => #000000
        padEl.dispatchEvent(createPointerEvent('pointermove', 0, 100));
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('#000000');

        // Release pointer and ensure subsequent pointermove does not change value
        padEl.dispatchEvent(createPointerEvent('pointerup', 0, 100));
        padEl.dispatchEvent(createPointerEvent('pointermove', 200, 0));
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('#000000');
    });

    it('should clear color when clearable without toggling popover and keep cleared on format switch', () => {
        const fixture = TestBed.createComponent(PiColorPicker);
        const changeSpy = vi.fn();
        const touchSpy = vi.fn();
        fixture.componentRef.setInput('clearable', true);
        fixture.componentInstance.colorChange.subscribe(changeSpy);
        fixture.componentInstance.touch.subscribe(touchSpy);
        fixture.detectChanges();

        const clearBtn = fixture.nativeElement.querySelector(
            '.pi-color-picker-clear'
        ) as HTMLElement;
        expect(clearBtn).toBeTruthy();

        clearBtn.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe('');
        expect(changeSpy).toHaveBeenCalledWith('');
        expect(touchSpy).toHaveBeenCalledTimes(1);
        expect(getPanel(fixture)).toBeNull();
        expect(getTrigger(fixture).textContent).toContain('Pick a color');

        // Open and switch format while cleared — should remain empty
        getTrigger(fixture).click();
        fixture.detectChanges();
        const tabs = Array.from(
            fixture.nativeElement.querySelectorAll('.pi-color-picker-format-btn')
        ) as HTMLButtonElement[];
        tabs[1].click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('');
        expect(
            fixture.nativeElement.querySelectorAll('.pi-color-picker-preset--active').length
        ).toBe(0);
    });

    it('should dismiss via PiOverlayService on Escape or outside click and auto-close when disabled', () => {
        const overlay = TestBed.inject(PiOverlayService);
        const bindSpy = vi.spyOn(overlay, 'bindDismiss');
        const fixture = TestBed.createComponent(PiColorPicker);
        fixture.detectChanges();

        getTrigger(fixture).click();
        fixture.detectChanges();
        expect(getPanel(fixture)).not.toBeNull();
        expect(bindSpy).toHaveBeenCalledTimes(1);

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        fixture.detectChanges();
        expect(getPanel(fixture)).toBeNull();

        // Re-open then disable dynamically
        getTrigger(fixture).click();
        fixture.detectChanges();
        expect(getPanel(fixture)).not.toBeNull();

        fixture.componentRef.setInput('disabled', true);
        fixture.detectChanges();
        expect(getPanel(fixture)).toBeNull();
        expect(getTrigger(fixture).disabled).toBe(true);

        getTrigger(fixture).click();
        fixture.detectChanges();
        expect(getPanel(fixture)).toBeNull();
    });

    it('should integrate with Reactive Forms (ControlValueAccessor)', () => {
        const fixture = TestBed.createComponent(ColorReactiveFormHost);
        fixture.detectChanges();

        const host = fixture.componentInstance;
        expect(getTrigger(fixture).textContent).toContain('#2563eb');

        getTrigger(fixture).click();
        fixture.detectChanges();
        const presets = Array.from(
            fixture.nativeElement.querySelectorAll('.pi-color-picker-preset')
        ) as HTMLButtonElement[];
        presets[0].click();
        fixture.detectChanges();
        expect(host.ctrl.value).toBe('#6622cc');

        // Closing marks touched
        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        fixture.detectChanges();
        expect(host.ctrl.touched).toBe(true);

        // Disable via FormControl
        host.ctrl.disable();
        fixture.detectChanges();
        expect(getTrigger(fixture).disabled).toBe(true);
        expect(getTrigger(fixture).classList.contains('pi-color-picker-trigger--disabled')).toBe(true);
    });

    it('should integrate with Angular Signal Forms ([formField])', () => {
        const fixture = TestBed.createComponent(ColorSignalFormHost);
        fixture.detectChanges();

        const host = fixture.componentInstance;
        expect(getTrigger(fixture).textContent).toContain('#6622cc');

        getTrigger(fixture).click();
        fixture.detectChanges();
        const presets = Array.from(
            fixture.nativeElement.querySelectorAll('.pi-color-picker-preset')
        ) as HTMLButtonElement[];
        presets[2].click();
        fixture.detectChanges();

        expect(host.model().color).toBe('#2563eb');
        expect(host.colorForm.color().value()).toBe('#2563eb');

        // Clear triggers required validation and marks touched
        (fixture.nativeElement.querySelector('.pi-color-picker-clear') as HTMLElement).click();
        fixture.detectChanges();
        expect(host.model().color).toBe('');
        expect(host.colorForm.color().touched()).toBe(true);
        expect(host.colorForm.color().invalid()).toBe(true);
        expect(getTrigger(fixture).getAttribute('aria-invalid')).toBe('true');

        // Schema disabled state propagates to control
        host.isDisabled.set(true);
        fixture.detectChanges();
        expect(getTrigger(fixture).disabled).toBe(true);
    });
});
