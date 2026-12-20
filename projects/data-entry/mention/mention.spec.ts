import { TestBed } from '@angular/core/testing';
import { PiMention } from './mention';

describe('PiMention', () => {
    it('should create', () => {
        const fixture = TestBed.createComponent(PiMention);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should writeValue to the model', () => {
        const fixture = TestBed.createComponent(PiMention);
        fixture.componentInstance.writeValue('Hello @alice');
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('Hello @alice');
    });
});
