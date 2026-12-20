import { TestBed } from '@angular/core/testing';
import { IPiTagRejectEvent } from './tag-input.types';
import { PiTagInput } from './tag-input';

describe('PiTagInput', () => {
    it('should add tags via Enter and remove last tag via Backspace', () => {
        const fixture = TestBed.createComponent(PiTagInput);
        const cvaChanges: (readonly string[])[] = [];
        fixture.componentInstance.registerOnChange((v) => cvaChanges.push(v));
        fixture.detectChanges();

        const input: HTMLInputElement = fixture.nativeElement.querySelector('.pi-tag-input-field');
        input.value = 'angular';
        input.dispatchEvent(new Event('input'));
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toEqual(['angular']);
        expect(cvaChanges).toEqual([['angular']]);

        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace' }));
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toEqual([]);
    });

    it('should reject duplicate and maxTags overflow with reasons', () => {
        const fixture = TestBed.createComponent(PiTagInput);
        fixture.componentRef.setInput('maxTags', 2);
        fixture.componentInstance.writeValue(['ts']);
        const rejected: IPiTagRejectEvent[] = [];
        fixture.componentInstance.tagRejected.subscribe((e) => rejected.push(e));
        fixture.detectChanges();

        const input: HTMLInputElement = fixture.nativeElement.querySelector('.pi-tag-input-field');
        // Duplicate
        input.value = 'ts';
        input.dispatchEvent(new Event('input'));
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        // Valid 2nd tag
        input.value = 'signals';
        input.dispatchEvent(new Event('input'));
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        // Overflow 3rd tag
        input.value = 'css';
        input.dispatchEvent(new Event('input'));
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toEqual(['ts', 'signals']);
        expect(rejected).toEqual([
            { value: 'ts', reason: 'duplicate' },
            { value: 'css', reason: 'max-tags' },
        ]);
    });

    it('should support removing a specific chip and clearing all tags', () => {
        const fixture = TestBed.createComponent(PiTagInput);
        fixture.componentRef.setInput('clearable', true);
        fixture.componentInstance.writeValue(['alpha', 'beta', 'gamma']);
        fixture.detectChanges();

        const removeBtns: NodeListOf<HTMLButtonElement> =
            fixture.nativeElement.querySelectorAll('.pi-tag-input-chip-remove');
        expect(removeBtns.length).toBe(3);
        removeBtns[1].click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toEqual(['alpha', 'gamma']);

        const clearBtn: HTMLButtonElement =
            fixture.nativeElement.querySelector('.pi-tag-input-clear');
        clearBtn.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toEqual([]);
    });
});
