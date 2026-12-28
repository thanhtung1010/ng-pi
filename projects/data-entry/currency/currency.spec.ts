import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { InputComponent } from '@ng-pi/data-entry/input';
import { PiCurrencyDirective } from './currency.directive';
import { PiCurrencyPipe } from './currency.pipe';
import { providePiCurrency } from './currency.provider';
import { PiCurrencyService } from './currency.service';
import { formatCurrencyValue, getLocaleSeparators, parseCurrencyValue } from './currency.utils';

@Component({
    imports: [ReactiveFormsModule, PiCurrencyDirective],
    template: `
        <input
            type="text"
            piCurrency
            currency="VND"
            [min]="1000"
            [max]="500000"
            [allowNegative]="false"
            [formControl]="vndControl"
            data-testid="native-vnd"
        />
        <input
            type="text"
            piCurrency
            currency="USD"
            formatOn="blur"
            [formControl]="usdBlurControl"
            data-testid="native-usd-blur"
        />
    `,
})
class NativeCurrencyHostComponent {
    readonly vndControl = new FormControl<number | null>(150000);
    readonly usdBlurControl = new FormControl<number | null>(1234.5);
}

@Component({
    imports: [ReactiveFormsModule, InputComponent, PiCurrencyDirective],
    template: `
        <pi-input
            piCurrency
            currency="USD"
            [formControl]="amountControl"
            allowClear
            data-testid="pi-input-usd"
        />
    `,
})
class PiInputCurrencyHostComponent {
    readonly amountControl = new FormControl<number | null>(2500.75);
}

describe('currency utilities', () => {
    it('should format VND, USD, EUR, JPY, and KRW with expected presets and fallbacks', () => {
        const vnd = formatCurrencyValue(1500000, { currency: 'VND' });
        expect(vnd).toContain('1.500.000');
        expect(vnd).toContain('₫');

        const usd = formatCurrencyValue(1234.5, { currency: 'USD' });
        expect(usd).toBe('$1,234.50');

        const noSymbol = formatCurrencyValue(1234.5, {
            currency: 'USD',
            showSymbol: false,
        });
        expect(noSymbol).toBe('1,234.50');

        const codeDisplay = formatCurrencyValue(500, {
            currency: 'USD',
            currencyDisplay: 'code',
        });
        expect(codeDisplay).toContain('USD');

        const compactUsd = formatCurrencyValue(1500000, {
            currency: 'USD',
            compact: true,
        });
        expect(compactUsd).toContain('1.5M');

        const jpy = formatCurrencyValue(9800, { currency: 'JPY' });
        expect(jpy).toContain('9,800');

        const krw = formatCurrencyValue(12000, { currency: 'KRW' });
        expect(krw).toContain('12,000');

        expect(formatCurrencyValue(null, { emptyFallback: '--' })).toBe('--');
        expect(formatCurrencyValue(undefined)).toBe('');
        expect(formatCurrencyValue(Number.NaN)).toBe('');
    });

    it('should parse locale-specific separators, negatives, min/max bounds, and strip non-numeric text', () => {
        expect(parseCurrencyValue('1.500.000 ₫', { currency: 'VND' })).toBe(1500000);
        expect(parseCurrencyValue('$1,234.56', { currency: 'USD' })).toBe(1234.56);
        expect(parseCurrencyValue('1.234,56 €', { currency: 'EUR' })).toBe(1234.56);
        expect(parseCurrencyValue('-$250.50', { currency: 'USD' })).toBe(-250.5);
        expect(
            parseCurrencyValue('-$250.50', { currency: 'USD', allowNegative: false })
        ).toBe(250.5);

        expect(
            parseCurrencyValue('500', { currency: 'VND', min: 1000, max: 10000 })
        ).toBe(1000);
        expect(
            parseCurrencyValue('50.000', { currency: 'VND', min: 1000, max: 10000 })
        ).toBe(10000);

        expect(parseCurrencyValue('abc VND', { currency: 'VND' })).toBeNull();
        expect(parseCurrencyValue('   ', { currency: 'USD' })).toBeNull();
    });

    it('should guard against prototype pollution, ReDoS payloads, repeated separators, -0, Infinity, and MAX_SAFE_INTEGER', () => {
        // Prototype keys must never return Object.prototype properties
        expect(getLocaleSeparators('__proto__')).toEqual({ group: ',', decimal: '.' });
        expect(getLocaleSeparators('constructor')).toEqual({ group: ',', decimal: '.' });
        expect(formatCurrencyValue(100, { currency: 'toString', locale: 'prototype' })).toContain('100');

        // Special numbers: -0, Infinity, -Infinity
        expect(formatCurrencyValue(-0, { currency: 'USD' })).toBe('$0.00');
        expect(formatCurrencyValue(Number.POSITIVE_INFINITY, { currency: 'USD' })).toBe('');
        expect(formatCurrencyValue(Number.NEGATIVE_INFINITY, { currency: 'USD' })).toBe('');
        expect(Object.is(parseCurrencyValue('-0', { currency: 'USD' }), 0)).toBe(true);

        // Adversarial long strings, multiple minus signs, repeated separators
        const longAdversarial = `${'9'.repeat(50000)}...,,,---`;
        const parsedLong = parseCurrencyValue(longAdversarial, { currency: 'USD' });
        expect(parsedLong).toBe(Number.MAX_SAFE_INTEGER);

        expect(parseCurrencyValue('---12..34..56', { currency: 'USD' })).toBe(-12.35);
        expect(parseCurrencyValue('99999999999999999999', { currency: 'VND' })).toBe(
            Number.MAX_SAFE_INTEGER
        );
    });
});

describe('PiCurrencyService & PiCurrencyPipe', () => {
    it('should use providePiCurrency() defaults and format via PiCurrencyPipe', () => {
        TestBed.configureTestingModule({
            providers: [providePiCurrency({ currency: 'USD', locale: 'en-US' })],
        });

        const service = TestBed.inject(PiCurrencyService);
        expect(service.format(1250.5)).toBe('$1,250.50');
        expect(service.parse('$1,250.50')).toBe(1250.5);

        const pipe = TestBed.runInInjectionContext(() => new PiCurrencyPipe());
        expect(pipe.transform(1250.5)).toBe('$1,250.50');
        expect(pipe.transform(1500000, 'VND')).toContain('1.500.000');
        expect(pipe.transform(2500000, 'USD', true)).toContain('2.5M');
        expect(pipe.transform(null, 'USD')).toBe('');
    });
});

describe('PiCurrencyDirective', () => {
    it('should sync clean numbers with Reactive Forms on native <input>, clamp on blur, and support formatOn="blur"', async () => {
        await TestBed.configureTestingModule({
            imports: [NativeCurrencyHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(NativeCurrencyHostComponent);
        fixture.detectChanges();

        const vndInput = fixture.nativeElement.querySelector(
            '[data-testid="native-vnd"]'
        ) as HTMLInputElement;
        expect(vndInput.value).toContain('150.000');

        // Typing formatted value updates FormControl to clean number
        vndInput.value = '250000';
        vndInput.setSelectionRange(6, 6);
        vndInput.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        expect(fixture.componentInstance.vndControl.value).toBe(250000);
        expect(vndInput.value).toContain('250.000');

        // Exceeding max clamps on blur
        vndInput.value = '900000';
        vndInput.dispatchEvent(new Event('input'));
        vndInput.dispatchEvent(new FocusEvent('focusout'));
        fixture.detectChanges();

        expect(fixture.componentInstance.vndControl.value).toBe(500000);
        expect(vndInput.value).toContain('500.000');

        // Below min clamps on blur
        vndInput.value = '100';
        vndInput.dispatchEvent(new Event('input'));
        vndInput.dispatchEvent(new FocusEvent('focusout'));
        fixture.detectChanges();

        expect(fixture.componentInstance.vndControl.value).toBe(1000);
        expect(vndInput.value).toContain('1.000');

        // formatOn="blur" keeps raw value during input and formats on blur
        const usdBlurInput = fixture.nativeElement.querySelector(
            '[data-testid="native-usd-blur"]'
        ) as HTMLInputElement;
        expect(usdBlurInput.value).toBe('$1,234.50');

        usdBlurInput.dispatchEvent(new FocusEvent('focusin'));
        usdBlurInput.value = '4200.75';
        usdBlurInput.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        expect(usdBlurInput.value).toBe('4200.75');
        expect(fixture.componentInstance.usdBlurControl.value).toBe(4200.75);

        usdBlurInput.dispatchEvent(new FocusEvent('focusout'));
        fixture.detectChanges();

        expect(usdBlurInput.value).toBe('$4,200.75');
    });

    it('should integrate seamlessly with <pi-input piCurrency> and Reactive Forms without NG01203', async () => {
        await TestBed.configureTestingModule({
            imports: [PiInputCurrencyHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(PiInputCurrencyHostComponent);
        fixture.detectChanges();

        const nativeInput = fixture.nativeElement.querySelector(
            '[data-testid="pi-input-usd"] input'
        ) as HTMLInputElement;
        expect(nativeInput).toBeTruthy();
        expect(nativeInput.value).toBe('$2,500.75');

        nativeInput.value = '10500.25';
        nativeInput.setSelectionRange(8, 8);
        nativeInput.dispatchEvent(new Event('input', { bubbles: true }));
        fixture.detectChanges();

        expect(fixture.componentInstance.amountControl.value).toBe(10500.25);
        expect(nativeInput.value).toBe('$10,500.25');

        const clearBtn = fixture.nativeElement.querySelector(
            'button[aria-label="Clear input"]'
        ) as HTMLButtonElement;
        expect(clearBtn).toBeTruthy();
        clearBtn.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.amountControl.value).toBeNull();
        expect(nativeInput.value).toBe('');
    });

    it('should defer formatting during IME composition and format cleanly on compositionend', async () => {
        await TestBed.configureTestingModule({
            imports: [NativeCurrencyHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(NativeCurrencyHostComponent);
        fixture.detectChanges();

        const vndInput = fixture.nativeElement.querySelector(
            '[data-testid="native-vnd"]'
        ) as HTMLInputElement;

        vndInput.dispatchEvent(new Event('compositionstart'));
        vndInput.value = '123456';
        vndInput.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        // While composing, DOM value is untouched and model does not prematurely rewrite
        expect(vndInput.value).toBe('123456');

        vndInput.dispatchEvent(new Event('compositionend'));
        fixture.detectChanges();

        expect(fixture.componentInstance.vndControl.value).toBe(123456);
        expect(vndInput.value).toContain('123.456');
    });

    it('should skip over thousand separators when pressing Backspace or Delete adjacent to them', async () => {
        await TestBed.configureTestingModule({
            imports: [NativeCurrencyHostComponent],
        }).compileComponents();

        const fixture = TestBed.createComponent(NativeCurrencyHostComponent);
        fixture.detectChanges();

        const vndInput = fixture.nativeElement.querySelector(
            '[data-testid="native-vnd"]'
        ) as HTMLInputElement;
        // Initial value is "150.000 ₫", dot is at index 3
        const dotIdx = vndInput.value.indexOf('.');
        expect(dotIdx).toBeGreaterThan(0);

        // Caret right after dot -> Backspace moves caret before dot so preceding digit is deleted
        vndInput.setSelectionRange(dotIdx + 1, dotIdx + 1);
        vndInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace' }));
        expect(vndInput.selectionStart).toBe(dotIdx);

        // Caret right before dot -> Delete moves caret after dot so following digit is deleted
        vndInput.setSelectionRange(dotIdx, dotIdx);
        vndInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete' }));
        expect(vndInput.selectionStart).toBe(dotIdx + 1);
    });
});
