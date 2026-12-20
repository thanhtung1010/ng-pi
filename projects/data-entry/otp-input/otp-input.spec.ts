import { TestBed } from '@angular/core/testing';
import { PiOtpInput } from './otp-input';

describe('PiOtpInput', () => {
    it('should create with default 6 slots', () => {
        const fixture = TestBed.createComponent(PiOtpInput);
        fixture.detectChanges();
        const inputs = fixture.nativeElement.querySelectorAll('input');
        expect(inputs.length).toBe(6);
    });

    it('should writeValue and populate slots', () => {
        const fixture = TestBed.createComponent(PiOtpInput);
        fixture.componentInstance.writeValue('123456');
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('123456');
    });
});
