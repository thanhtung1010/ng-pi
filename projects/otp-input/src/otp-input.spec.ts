import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import { PiOtpInput } from './otp-input';

function dispatchInput(inputEl: HTMLInputElement, value: string): void {
    inputEl.value = value;
    inputEl.dispatchEvent(new Event('input', { bubbles: true }));
}

function dispatchKeyDown(inputEl: HTMLInputElement, key: string): KeyboardEvent {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    inputEl.dispatchEvent(event);
    return event;
}

function dispatchPaste(inputEl: HTMLInputElement, text: string): Event {
    const event = new Event('paste', { bubbles: true, cancelable: true }) as ClipboardEvent;
    Object.defineProperty(event, 'clipboardData', {
        value: {
            getData: (type: string) => (type === 'text' || type === 'text/plain' ? text : ''),
        },
    });
    inputEl.dispatchEvent(event);
    return event;
}

@Component({
    imports: [ReactiveFormsModule, PiOtpInput],
    template: `<pi-otp-input [formControl]="ctrl" [length]="4" />`,
})
class OtpReactiveFormHost {
    readonly ctrl = new FormControl<string>('', { nonNullable: true });
}

@Component({
    imports: [FormField, PiOtpInput],
    template: `<pi-otp-input [formField]="otpForm.code" [length]="4" />`,
})
class OtpSignalFormHost {
    readonly model = signal({ code: '' });
    readonly otpForm = form(this.model, (schema) => {
        required(schema.code);
    });
}

describe('PiOtpInput', () => {
    it('should create with default 6 numeric slots and proper attributes', () => {
        const fixture = TestBed.createComponent(PiOtpInput);
        fixture.detectChanges();
        const inputs = Array.from(
            fixture.nativeElement.querySelectorAll('input')
        ) as HTMLInputElement[];

        expect(inputs.length).toBe(6);
        expect(inputs[0].type).toBe('text');
        expect(inputs[0].getAttribute('inputmode')).toBe('numeric');
        expect(inputs[0].getAttribute('autocomplete')).toBe('one-time-code');
        expect(inputs[1].getAttribute('autocomplete')).toBe('off');
    });

    it('should customize length, clamp bounds, handle NaN, and render separator', () => {
        const fixture = TestBed.createComponent(PiOtpInput);
        fixture.componentRef.setInput('length', 4);
        fixture.componentRef.setInput('separatorIndex', 2);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelectorAll('input').length).toBe(4);
        expect(fixture.nativeElement.querySelectorAll('.pi-otp-separator').length).toBe(1);

        fixture.componentRef.setInput('length', 20);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('input').length).toBe(12);

        fixture.componentRef.setInput('length', 0);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('input').length).toBe(1);

        fixture.componentRef.setInput('length', Number.NaN);
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelectorAll('input').length).toBe(6);
    });

    it('should auto-advance focus on input and emit completed when all slots are filled', () => {
        const fixture = TestBed.createComponent(PiOtpInput);
        fixture.componentRef.setInput('length', 4);
        const completedSpy = vi.fn();
        fixture.componentInstance.completed.subscribe(completedSpy);
        fixture.detectChanges();

        const inputs = Array.from(
            fixture.nativeElement.querySelectorAll('input')
        ) as HTMLInputElement[];

        inputs[0].focus();
        dispatchInput(inputs[0], '3');
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('3');
        expect(document.activeElement).toBe(inputs[1]);
        expect(completedSpy).not.toHaveBeenCalled();

        dispatchInput(inputs[1], '1');
        dispatchInput(inputs[2], '4');
        expect(completedSpy).not.toHaveBeenCalled();

        dispatchInput(inputs[3], '1');
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('3141');
        expect(completedSpy).toHaveBeenCalledTimes(1);
        expect(completedSpy).toHaveBeenCalledWith('3141');
    });

    it('should reject invalid characters without clearing an existing slot value', () => {
        const fixture = TestBed.createComponent(PiOtpInput);
        fixture.componentRef.setInput('length', 4);
        fixture.componentInstance.writeValue('1234');
        fixture.detectChanges();

        const inputs = Array.from(
            fixture.nativeElement.querySelectorAll('input')
        ) as HTMLInputElement[];

        dispatchInput(inputs[1], 'x');
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe('1234');
        expect(inputs[1].value).toBe('2');
    });

    it('should support alphanumeric filtering when type is alphanumeric', () => {
        const fixture = TestBed.createComponent(PiOtpInput);
        fixture.componentRef.setInput('length', 4);
        fixture.componentRef.setInput('type', 'alphanumeric');
        fixture.detectChanges();

        const inputs = Array.from(
            fixture.nativeElement.querySelectorAll('input')
        ) as HTMLInputElement[];

        expect(inputs[0].getAttribute('inputmode')).toBe('text');
        dispatchPaste(inputs[0], 'A7-b9!@');
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe('A7b9');
        expect(inputs.map((el) => el.value)).toEqual(['A', '7', 'b', '9']);
    });

    it('should split clipboard paste across slots with partial, sanitized, and overflow handling', () => {
        const fixture = TestBed.createComponent(PiOtpInput);
        fixture.componentRef.setInput('length', 6);
        const completedSpy = vi.fn();
        fixture.componentInstance.completed.subscribe(completedSpy);
        fixture.detectChanges();

        const inputs = Array.from(
            fixture.nativeElement.querySelectorAll('input')
        ) as HTMLInputElement[];

        // Partial paste
        dispatchPaste(inputs[0], '12-3');
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('123');
        expect(inputs.map((el) => el.value)).toEqual(['1', '2', '3', '', '', '']);
        expect(document.activeElement).toBe(inputs[3]);
        expect(completedSpy).not.toHaveBeenCalled();

        // Complete remaining slots from index 3
        dispatchPaste(inputs[3], '456');
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('123456');
        expect(completedSpy).toHaveBeenCalledWith('123456');

        // Overflow paste truncates to length
        completedSpy.mockClear();
        dispatchPaste(inputs[0], '987654321');
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('987654');
        expect(inputs.map((el) => el.value)).toEqual(['9', '8', '7', '6', '5', '4']);
        expect(document.activeElement).toBe(inputs[5]);
        expect(completedSpy).toHaveBeenCalledWith('987654');
    });

    it('should navigate with Backspace, Delete, ArrowLeft, ArrowRight, Home, and End without shifting slots', () => {
        const fixture = TestBed.createComponent(PiOtpInput);
        fixture.componentRef.setInput('length', 4);
        fixture.componentInstance.writeValue('1234');
        fixture.detectChanges();

        const inputs = Array.from(
            fixture.nativeElement.querySelectorAll('input')
        ) as HTMLInputElement[];

        // Backspace on filled slot 2 clears only slot 2 while preserving slot 3
        inputs[2].focus();
        dispatchKeyDown(inputs[2], 'Backspace');
        fixture.detectChanges();
        expect(inputs.map((el) => el.value)).toEqual(['1', '2', '', '4']);
        expect(fixture.componentInstance.value()).toBe('124');

        // Backspace on now-empty slot 2 clears slot 1 and moves focus to slot 1
        dispatchKeyDown(inputs[2], 'Backspace');
        fixture.detectChanges();
        expect(inputs.map((el) => el.value)).toEqual(['1', '', '', '4']);
        expect(document.activeElement).toBe(inputs[1]);

        // Arrow navigation, Home, End
        dispatchKeyDown(inputs[1], 'ArrowLeft');
        expect(document.activeElement).toBe(inputs[0]);
        dispatchKeyDown(inputs[0], 'ArrowRight');
        expect(document.activeElement).toBe(inputs[1]);
        dispatchKeyDown(inputs[1], 'End');
        expect(document.activeElement).toBe(inputs[3]);
        dispatchKeyDown(inputs[3], 'Home');
        expect(document.activeElement).toBe(inputs[0]);

        // Delete clears current slot in place
        dispatchKeyDown(inputs[0], 'Delete');
        fixture.detectChanges();
        expect(inputs.map((el) => el.value)).toEqual(['', '', '', '4']);
        expect(fixture.componentInstance.value()).toBe('4');
    });

    it('should render password inputs when mask is enabled', () => {
        const fixture = TestBed.createComponent(PiOtpInput);
        fixture.componentRef.setInput('mask', true);
        fixture.detectChanges();

        const inputs = Array.from(
            fixture.nativeElement.querySelectorAll('input')
        ) as HTMLInputElement[];
        expect(inputs.every((el) => el.type === 'password')).toBe(true);
    });

    it('should enforce disabled, readonly, and invalid/status states', () => {
        const fixture = TestBed.createComponent(PiOtpInput);
        fixture.componentRef.setInput('length', 4);
        fixture.componentInstance.writeValue('1234');
        fixture.componentRef.setInput('readonly', true);
        fixture.detectChanges();

        const inputs = Array.from(
            fixture.nativeElement.querySelectorAll('input')
        ) as HTMLInputElement[];

        expect(inputs[0].readOnly).toBe(true);
        expect(inputs[0].classList.contains('pi-otp-slot--readonly')).toBe(true);

        // Readonly blocks edits & paste, but allows arrow navigation
        dispatchKeyDown(inputs[1], 'Backspace');
        dispatchPaste(inputs[0], '9999');
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('1234');

        inputs[0].focus();
        dispatchKeyDown(inputs[0], 'ArrowRight');
        expect(document.activeElement).toBe(inputs[1]);

        // Invalid & warning states
        fixture.componentRef.setInput('readonly', false);
        fixture.componentRef.setInput('invalid', true);
        fixture.detectChanges();
        expect(inputs[0].getAttribute('aria-invalid')).toBe('true');
        expect(inputs[0].classList.contains('pi-otp-slot--error')).toBe(true);

        fixture.componentRef.setInput('invalid', false);
        fixture.componentRef.setInput('status', 'warning');
        fixture.detectChanges();
        expect(inputs[0].classList.contains('pi-otp-slot--warning')).toBe(true);

        // Disabled state
        fixture.componentRef.setInput('disabled', true);
        fixture.detectChanges();
        expect(inputs.every((el) => el.disabled)).toBe(true);
        expect(inputs[0].classList.contains('pi-otp-slot--disabled')).toBe(true);
        dispatchInput(inputs[0], '9');
        expect(fixture.componentInstance.value()).toBe('1234');
    });

    it('should emit touch only when focus leaves the OTP slot group', () => {
        const fixture = TestBed.createComponent(PiOtpInput);
        fixture.componentRef.setInput('length', 4);
        const touchSpy = vi.fn();
        const onTouchedSpy = vi.fn();
        fixture.componentInstance.touch.subscribe(touchSpy);
        fixture.componentInstance.registerOnTouched(onTouchedSpy);
        fixture.detectChanges();

        const inputs = Array.from(
            fixture.nativeElement.querySelectorAll('input')
        ) as HTMLInputElement[];

        // Moving focus to another slot in the same group should NOT mark touched
        inputs[0].dispatchEvent(new FocusEvent('blur', { relatedTarget: inputs[1] }));
        expect(touchSpy).not.toHaveBeenCalled();
        expect(onTouchedSpy).not.toHaveBeenCalled();

        // Moving focus outside the group SHOULD mark touched
        inputs[1].dispatchEvent(new FocusEvent('blur', { relatedTarget: null }));
        expect(touchSpy).toHaveBeenCalledTimes(1);
        expect(onTouchedSpy).toHaveBeenCalledTimes(1);
    });

    it('should implement ControlValueAccessor methods and sync with Reactive Forms', () => {
        const fixture = TestBed.createComponent(OtpReactiveFormHost);
        fixture.detectChanges();

        const inputs = Array.from(
            fixture.nativeElement.querySelectorAll('input')
        ) as HTMLInputElement[];

        fixture.componentInstance.ctrl.setValue('7890');
        fixture.detectChanges();
        expect(inputs.map((el) => el.value)).toEqual(['7', '8', '9', '0']);

        dispatchPaste(inputs[0], '4321');
        fixture.detectChanges();
        expect(fixture.componentInstance.ctrl.value).toBe('4321');

        fixture.componentInstance.ctrl.disable();
        fixture.detectChanges();
        expect(inputs.every((el) => el.disabled)).toBe(true);

        fixture.componentInstance.ctrl.enable();
        fixture.detectChanges();
        expect(inputs.every((el) => !el.disabled)).toBe(true);

        inputs[0].dispatchEvent(new FocusEvent('blur', { relatedTarget: null }));
        fixture.detectChanges();
        expect(fixture.componentInstance.ctrl.touched).toBe(true);
    });

    it('should synchronize value, validation, and touched state with Angular Signal Forms', async () => {
        const fixture = TestBed.createComponent(OtpSignalFormHost);
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();

        const inputs = Array.from(
            fixture.nativeElement.querySelectorAll('input')
        ) as HTMLInputElement[];

        // Initially empty -> required validator makes field invalid
        expect(fixture.componentInstance.otpForm.code().invalid()).toBe(true);
        expect(inputs[0].getAttribute('aria-invalid')).toBe('true');

        // User pastes OTP -> model updates and becomes valid
        dispatchPaste(inputs[0], '2468');
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(fixture.componentInstance.model().code).toBe('2468');
        expect(fixture.componentInstance.otpForm.code().valid()).toBe(true);
        expect(inputs[0].getAttribute('aria-invalid')).toBeNull();

        // Programmatic model update reflects in slot inputs
        fixture.componentInstance.model.set({ code: '1357' });
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();
        expect(inputs.map((el) => el.value)).toEqual(['1', '3', '5', '7']);

        // Blur outside marks Signal Form field touched
        inputs[0].dispatchEvent(new FocusEvent('blur', { relatedTarget: null }));
        fixture.detectChanges();
        await fixture.whenStable();
        expect(fixture.componentInstance.otpForm.code().touched()).toBe(true);
    });
});
