import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiSelect } from './select';

describe('PiSelect', () => {
    let fixture: ComponentFixture<PiSelect>;

    const sampleOptions = [
        { value: 'disabled', label: 'Disabled Option', disabled: true },
        { value: 'ng', label: 'Angular' },
        { value: 'tw', label: 'Tailwind' },
    ];

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiSelect],
        }).compileComponents();

        fixture = TestBed.createComponent(PiSelect);
        fixture.componentRef.setInput('options', sampleOptions);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('Select...');
    });

    it('should open dropdown without auto-selecting when autoSelectFirst is false (default)', () => {
        expect(fixture.componentInstance.autoSelectFirst()).toBe(false);
        const trigger = fixture.nativeElement.querySelector('.pi-select-trigger') as HTMLElement;
        trigger.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBeNull();
        expect(document.querySelector('.pi-select-panel')).toBeTruthy();
    });

    it('should auto-select first non-disabled option and keep dropdown open when autoSelectFirst is true', () => {
        fixture.componentRef.setInput('autoSelectFirst', true);
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('.pi-select-trigger') as HTMLElement;
        trigger.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe('ng');
        expect(document.querySelector('.pi-select-panel')).toBeTruthy();
    });

    it('should hide selected checkmark icon when showSelectedIcon is false', () => {
        fixture.componentInstance.value.set('ng');
        fixture.componentRef.setInput('showSelectedIcon', false);
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('.pi-select-trigger') as HTMLElement;
        trigger.click();
        fixture.detectChanges();

        expect(document.querySelector('.pi-select-option-check')).toBeNull();

        fixture.componentRef.setInput('showSelectedIcon', true);
        fixture.detectChanges();

        expect(document.querySelector('.pi-select-option-check')).toBeTruthy();
    });
});
