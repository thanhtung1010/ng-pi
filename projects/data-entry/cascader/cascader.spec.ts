import { TestBed } from '@angular/core/testing';
import { PiCascader } from './cascader';

describe('PiCascader', () => {
    it('should create', () => {
        const fixture = TestBed.createComponent(PiCascader);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should display formatted path when value is written', () => {
        const fixture = TestBed.createComponent(PiCascader);
        fixture.componentRef.setInput('options', [
            {
                value: 'vn',
                label: 'Vietnam',
                children: [{ value: 'hcm', label: 'Ho Chi Minh City' }],
            },
        ]);
        fixture.componentInstance.writeValue(['vn', 'hcm']);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Vietnam / Ho Chi Minh City');
    });
});
