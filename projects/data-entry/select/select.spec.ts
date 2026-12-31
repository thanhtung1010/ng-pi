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

    it('should open dropdown without auto-selecting when autoSelectFirst is false (default)', async () => {
        expect(fixture.componentInstance.autoSelectFirst()).toBe(false);
        const trigger = fixture.nativeElement.querySelector('.pi-select-trigger') as HTMLElement;
        trigger.click();
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBeNull();
        expect(trigger.getAttribute('aria-expanded')).toBe('true');
        expect(document.querySelector('.pi-select-panel')).toBeTruthy();
    });

    it('should stay open and empty when reopened after clearing a previous value with autoSelectFirst false', async () => {
        fixture.componentRef.setInput('clearable', true);
        fixture.componentInstance.value.set('ng');
        fixture.detectChanges();

        const clearBtn = fixture.nativeElement.querySelector('.pi-select-clear') as HTMLButtonElement;
        expect(clearBtn).toBeTruthy();
        clearBtn.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBeNull();

        const trigger = fixture.nativeElement.querySelector('.pi-select-trigger') as HTMLElement;
        trigger.click();
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBeNull();
        expect(trigger.getAttribute('aria-expanded')).toBe('true');
        expect(document.querySelector('.pi-select-panel')).toBeTruthy();
    });

    it('should commit selection and close panel when clicking an option in single-select mode', async () => {
        const trigger = fixture.nativeElement.querySelector('.pi-select-trigger') as HTMLElement;
        trigger.click();
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();

        const options = Array.from(document.querySelectorAll('.pi-select-option')) as HTMLButtonElement[];
        const tailwindOption = options.find((el) => el.textContent?.includes('Tailwind'));
        expect(tailwindOption).toBeTruthy();

        tailwindOption!.click();
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe('tw');
        expect(trigger.getAttribute('aria-expanded')).toBe('false');
        expect(document.querySelector('.pi-select-panel')).toBeNull();
    });

    it('should auto-select first non-disabled option and keep dropdown open when autoSelectFirst is true', async () => {
        fixture.componentRef.setInput('autoSelectFirst', true);
        fixture.detectChanges();

        const trigger = fixture.nativeElement.querySelector('.pi-select-trigger') as HTMLElement;
        trigger.click();
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe('ng');
        expect(trigger.getAttribute('aria-expanded')).toBe('true');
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
