import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, disabled as formDisabled, form, required } from '@angular/forms/signals';
import { PiOverlayService } from '@ng-pi/base/overlay';
import { formatIsoWithOffset } from '@ng-pi/base/utils';
import { PiDateRangePicker } from './date-range-picker';
import { IPiDateRangePreset, IPiDateRangeValue } from './date-range-picker.types';

function isoMidnight(year: number, month: number, day: number): string {
    return formatIsoWithOffset(new Date(year, month - 1, day, 0, 0, 0, 0));
}

function getTrigger(fixture: ComponentFixture<unknown>): HTMLElement {
    return fixture.nativeElement.querySelector('.pi-date-range-trigger') as HTMLElement;
}

function getPanel(fixture: ComponentFixture<unknown>): HTMLElement | null {
    return fixture.nativeElement.querySelector('.pi-date-range-panel');
}

function getCalendarTitles(fixture: ComponentFixture<unknown>): string[] {
    return Array.from(
        fixture.nativeElement.querySelectorAll('.pi-date-range-title')
    ).map((el) => (el as HTMLElement).textContent?.trim() ?? '');
}

function getInMonthCell(fixture: ComponentFixture<unknown>, iso: string): HTMLButtonElement | null {
    const buttons = Array.from(
        fixture.nativeElement.querySelectorAll(`button.pi-date-range-cell[data-iso="${iso}"]`)
    ) as HTMLButtonElement[];
    return buttons.find((btn) => !btn.classList.contains('pi-date-range-cell--outside')) ?? null;
}

@Component({
    imports: [ReactiveFormsModule, PiDateRangePicker],
    template: `<pi-date-range-picker [formControl]="ctrl" [presets]="presets" />`,
})
class DateRangeReactiveFormHost {
    readonly ctrl = new FormControl<IPiDateRangeValue | null>(null);
    readonly presets: readonly IPiDateRangePreset[] = [
        { label: 'May Sprint', value: { start: '2026-05-04', end: '2026-05-15' } },
    ];
}

@Component({
    imports: [FormField, PiDateRangePicker],
    template: `<pi-date-range-picker [formField]="rangeForm.range" />`,
})
class DateRangeSignalFormHost {
    readonly isDisabled = signal(false);
    readonly model = signal<{ range: IPiDateRangeValue | null }>({
        range: { start: '2026-05-01', end: '2026-05-10' },
    });
    readonly rangeForm = form(this.model, (schema) => {
        required(schema.range);
        formDisabled(schema.range, { when: () => this.isDisabled() });
    });
}

describe('PiDateRangePicker', () => {
    it('should create with default placeholders, dual calendar icons, and closed panel', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.detectChanges();

        expect(fixture.componentInstance).toBeTruthy();
        const inputs = fixture.nativeElement.querySelectorAll(
            'input.pi-date-range-input'
        ) as NodeListOf<HTMLInputElement>;
        expect(inputs.length).toBe(2);
        expect(inputs[0].placeholder).toBe('YYYY-MM-DD');
        expect(inputs[1].placeholder).toBe('YYYY-MM-DD');
        expect(inputs[0].readOnly).toBe(false);
        expect(inputs[1].readOnly).toBe(false);
        const icons = fixture.nativeElement.querySelectorAll('.pi-date-range-icon');
        expect(icons.length).toBe(2);
        const sepIcon = fixture.nativeElement.querySelector('.pi-date-range-sep pi-icon');
        expect(sepIcon).toBeTruthy();
        expect(getPanel(fixture)).toBeNull();
    });

    it('should set readonly on inputs and toggle calendar cleanly when editable is false', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.componentRef.setInput('editable', false);
        fixture.detectChanges();

        const inputs = Array.from(
            fixture.nativeElement.querySelectorAll('input.pi-date-range-input')
        ) as HTMLInputElement[];
        expect(inputs.length).toBe(2);
        expect(inputs.every((el) => el.readOnly)).toBe(true);
        expect(inputs.every((el) => el.getAttribute('inputmode') === 'none')).toBe(true);
        expect(inputs.every((el) => el.classList.contains('pi-date-range-input--readonly'))).toBe(true);

        // Clicking readonly input toggles panel open and closed
        inputs[0].click();
        fixture.detectChanges();
        expect(getPanel(fixture)).not.toBeNull();

        inputs[0].click();
        fixture.detectChanges();
        expect(getPanel(fixture)).toBeNull();

        // Typing events are ignored when editable is false
        inputs[0].value = '2026-07-01';
        inputs[0].dispatchEvent(new Event('input'));
        inputs[0].dispatchEvent(new Event('blur'));
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBeNull();
    });

    it('should support custom separatorIcon and backward-compatible text separator', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.componentRef.setInput('separatorIcon', 'chevron-right');
        fixture.detectChanges();

        const sepEl = fixture.nativeElement.querySelector('.pi-date-range-sep') as HTMLElement;
        expect(sepEl.querySelector('pi-icon')).toBeTruthy();

        fixture.componentRef.setInput('separator', 'to');
        fixture.detectChanges();
        expect(sepEl.querySelector('pi-icon')).toBeNull();
        expect(sepEl.textContent?.trim()).toBe('to');
    });

    it('should normalize non-padded dates to full ISO 8601 by default while keeping YYYY-MM-DD display', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.componentInstance.writeValue({ start: '2026/5/3', end: '2026-5-9' });
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toEqual({
            start: isoMidnight(2026, 5, 3),
            end: isoMidnight(2026, 5, 9),
        });
        const inputs = fixture.nativeElement.querySelectorAll(
            'input.pi-date-range-input'
        ) as NodeListOf<HTMLInputElement>;
        expect(inputs[0].value).toBe('2026-05-03');
        expect(inputs[1].value).toBe('2026-05-09');
    });

    it('should emit calendar YYYY-MM-DD when valueFormat is date', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.componentRef.setInput('valueFormat', 'date');
        fixture.componentInstance.writeValue({ start: '2026/5/3', end: '2026-5-9' });
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toEqual({
            start: '2026-05-03',
            end: '2026-05-09',
        });

        getTrigger(fixture).click();
        fixture.detectChanges();
        getInMonthCell(fixture, '2026-05-10')!.click();
        fixture.detectChanges();
        getInMonthCell(fixture, '2026-05-20')!.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toEqual({
            start: '2026-05-10',
            end: '2026-05-20',
        });
    });

    it('should parse full ISO 8601 strings with offset or Z in value, minDate, maxDate, and manual input', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.componentRef.setInput('minDate', '2027-01-01T00:00:00+07:00');
        fixture.componentRef.setInput('maxDate', '2027-01-31T23:59:59+07:00');
        fixture.componentInstance.writeValue({
            start: '2027-01-02T00:25:00+07:00',
            end: '2027-01-10T17:25:00.000Z',
        });
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toEqual({
            start: formatIsoWithOffset(new Date('2027-01-02T00:25:00+07:00')),
            end: formatIsoWithOffset(new Date('2027-01-10T17:25:00.000Z')),
        });

        const [startInput] = Array.from(
            fixture.nativeElement.querySelectorAll('input.pi-date-range-input')
        ) as HTMLInputElement[];
        startInput.value = '2027-01-05T08:15:00+07:00';
        startInput.dispatchEvent(new Event('input'));
        startInput.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        expect(fixture.componentInstance.value()?.start).toBe(
            formatIsoWithOffset(new Date('2027-01-05T08:15:00+07:00'))
        );
    });

    it('should render start and end dates in editable inputs after writeValue', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.componentInstance.writeValue({ start: '2026-05-01', end: '2026-05-10' });
        fixture.detectChanges();

        const inputs = fixture.nativeElement.querySelectorAll(
            'input.pi-date-range-input'
        ) as NodeListOf<HTMLInputElement>;
        expect(inputs[0].value).toBe('2026-05-01');
        expect(inputs[1].value).toBe('2026-05-10');
    });

    it('should decouple left and right calendar panel navigation', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.componentInstance.writeValue({ start: '2026-11-05', end: '2026-11-12' });
        fixture.detectChanges();

        getTrigger(fixture).click();
        fixture.detectChanges();
        expect(getCalendarTitles(fixture)).toEqual(['November 2026', 'December 2026']);

        // Navigating right panel forward does not shift left panel
        const nextRightMonth = fixture.nativeElement.querySelector(
            'button[aria-label="Next month (end calendar)"]'
        ) as HTMLButtonElement;
        nextRightMonth.click();
        fixture.detectChanges();
        expect(getCalendarTitles(fixture)).toEqual(['November 2026', 'January 2027']);

        // Navigating left panel backward does not shift right panel
        const prevLeftMonth = fixture.nativeElement.querySelector(
            'button[aria-label="Previous month (start calendar)"]'
        ) as HTMLButtonElement;
        prevLeftMonth.click();
        fixture.detectChanges();
        expect(getCalendarTitles(fixture)).toEqual(['October 2026', 'January 2027']);

        // Navigating right year forward does not shift left panel
        const nextRightYear = fixture.nativeElement.querySelector(
            'button[aria-label="Next year (end calendar)"]'
        ) as HTMLButtonElement;
        nextRightYear.click();
        fixture.detectChanges();
        expect(getCalendarTitles(fixture)).toEqual(['October 2026', 'January 2028']);

        // Navigating left year backward does not shift right panel
        const prevLeftYear = fixture.nativeElement.querySelector(
            'button[aria-label="Previous year (start calendar)"]'
        ) as HTMLButtonElement;
        prevLeftYear.click();
        fixture.detectChanges();
        expect(getCalendarTitles(fixture)).toEqual(['October 2025', 'January 2028']);
    });

    it('should allow manual date typing with parsing, validation, and auto-ordering', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.detectChanges();

        const [startInput, endInput] = Array.from(
            fixture.nativeElement.querySelectorAll('input.pi-date-range-input')
        ) as HTMLInputElement[];

        startInput.value = '2026-06-15';
        startInput.dispatchEvent(new Event('input'));
        startInput.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        endInput.value = '2026-06-25';
        endInput.dispatchEvent(new Event('input'));
        endInput.dispatchEvent(new Event('blur'));
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toEqual({
            start: isoMidnight(2026, 6, 15),
            end: isoMidnight(2026, 6, 25),
        });

        // Invalid date reverts on blur without corrupting value
        endInput.value = '2026-02-31';
        endInput.dispatchEvent(new Event('input'));
        endInput.dispatchEvent(new Event('blur'));
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toEqual({
            start: isoMidnight(2026, 6, 15),
            end: isoMidnight(2026, 6, 25),
        });
        expect(endInput.value).toBe('2026-06-25');
    });

    it('should select a range across both dual calendars, emit once, and close', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        const rangeSpy = vi.fn();
        const touchSpy = vi.fn();
        fixture.componentInstance.rangeChange.subscribe(rangeSpy);
        fixture.componentInstance.touch.subscribe(touchSpy);
        fixture.componentInstance.writeValue({ start: '2026-05-01', end: '2026-05-02' });
        fixture.detectChanges();

        getTrigger(fixture).click();
        fixture.detectChanges();
        expect(getCalendarTitles(fixture)).toEqual(['May 2026', 'June 2026']);

        getInMonthCell(fixture, '2026-05-20')!.click();
        fixture.detectChanges();
        expect(getPanel(fixture)).not.toBeNull();
        expect(rangeSpy).not.toHaveBeenCalled();

        getInMonthCell(fixture, '2026-06-05')!.click();
        fixture.detectChanges();

        const expected = {
            start: isoMidnight(2026, 5, 20),
            end: isoMidnight(2026, 6, 5),
        };
        expect(fixture.componentInstance.value()).toEqual(expected);
        expect(rangeSpy).toHaveBeenCalledTimes(1);
        expect(rangeSpy).toHaveBeenCalledWith(expected);
        expect(touchSpy).toHaveBeenCalledTimes(1);
        expect(getPanel(fixture)).toBeNull();
    });

    it('should auto-swap when end date is selected earlier than start date', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        const rangeSpy = vi.fn();
        fixture.componentInstance.rangeChange.subscribe(rangeSpy);
        fixture.componentInstance.writeValue({ start: '2026-05-01', end: '2026-05-02' });
        fixture.detectChanges();

        getTrigger(fixture).click();
        fixture.detectChanges();

        getInMonthCell(fixture, '2026-05-25')!.click();
        fixture.detectChanges();
        getInMonthCell(fixture, '2026-05-10')!.click();
        fixture.detectChanges();

        const expected = {
            start: isoMidnight(2026, 5, 10),
            end: isoMidnight(2026, 5, 25),
        };
        expect(fixture.componentInstance.value()).toEqual(expected);
        expect(rangeSpy).toHaveBeenCalledWith(expected);
    });

    it('should support single-day range selection when clicking the same date twice', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.componentInstance.writeValue({ start: '2026-05-01', end: '2026-05-02' });
        fixture.detectChanges();

        getTrigger(fixture).click();
        fixture.detectChanges();

        const dayCell = getInMonthCell(fixture, '2026-05-15')!;
        dayCell.click();
        fixture.detectChanges();
        getInMonthCell(fixture, '2026-05-15')!.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toEqual({
            start: isoMidnight(2026, 5, 15),
            end: isoMidnight(2026, 5, 15),
        });
        expect(getPanel(fixture)).toBeNull();
    });

    it('should preview hovered range while end date is pending and clear preview on mouseleave', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.componentInstance.writeValue({ start: '2026-05-01', end: '2026-05-02' });
        fixture.detectChanges();

        getTrigger(fixture).click();
        fixture.detectChanges();

        // Pick start date
        getInMonthCell(fixture, '2026-05-15')!.click();
        fixture.detectChanges();

        // Forward hover
        getInMonthCell(fixture, '2026-05-18')!.dispatchEvent(new MouseEvent('mouseenter'));
        fixture.detectChanges();
        expect(
            getInMonthCell(fixture, '2026-05-16')!.classList.contains('pi-date-range-cell--in-preview')
        ).toBe(true);
        expect(
            getInMonthCell(fixture, '2026-05-18')!.classList.contains('pi-date-range-cell--in-preview')
        ).toBe(true);
        expect(
            getInMonthCell(fixture, '2026-05-15')!.classList.contains('pi-date-range-cell--start')
        ).toBe(true);

        // Reverse hover
        getInMonthCell(fixture, '2026-05-12')!.dispatchEvent(new MouseEvent('mouseenter'));
        fixture.detectChanges();
        expect(
            getInMonthCell(fixture, '2026-05-12')!.classList.contains('pi-date-range-cell--in-preview')
        ).toBe(true);
        expect(
            getInMonthCell(fixture, '2026-05-14')!.classList.contains('pi-date-range-cell--in-preview')
        ).toBe(true);
        expect(
            getInMonthCell(fixture, '2026-05-18')!.classList.contains('pi-date-range-cell--in-preview')
        ).toBe(false);

        // Mouse leave clears preview
        const calendarsEl = fixture.nativeElement.querySelector(
            '.pi-date-range-calendars'
        ) as HTMLElement;
        calendarsEl.dispatchEvent(new MouseEvent('mouseleave'));
        fixture.detectChanges();
        expect(
            fixture.nativeElement.querySelectorAll('.pi-date-range-cell--in-preview').length
        ).toBe(0);
    });

    it('should apply presets, mark active preset, auto-swap reversed presets, and disable out-of-bounds presets', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        const presets: readonly IPiDateRangePreset[] = [
            { label: 'Valid Range', value: { start: '2026-05-10', end: '2026-05-20' } },
            { label: 'Reversed Range', value: { start: '2026-05-18', end: '2026-05-12' } },
            { label: 'Out of Bounds', value: { start: '2026-04-01', end: '2026-04-05' } },
        ];
        fixture.componentRef.setInput('presets', presets);
        fixture.componentRef.setInput('minDate', '2026-05-01');
        fixture.componentRef.setInput('maxDate', '2026-05-31');
        fixture.detectChanges();

        getTrigger(fixture).click();
        fixture.detectChanges();

        const presetBtns = Array.from(
            fixture.nativeElement.querySelectorAll('.pi-date-range-preset-btn')
        ) as HTMLButtonElement[];
        expect(presetBtns.length).toBe(3);
        expect(presetBtns[2].disabled).toBe(true);

        // Clicking out-of-bounds preset does nothing
        presetBtns[2].click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBeNull();

        // Clicking reversed preset auto-swaps and commits
        presetBtns[1].click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toEqual({
            start: isoMidnight(2026, 5, 12),
            end: isoMidnight(2026, 5, 18),
        });
        expect(getPanel(fixture)).toBeNull();

        // Re-open and verify active state on selected preset
        getTrigger(fixture).click();
        fixture.detectChanges();
        const reopenedBtns = Array.from(
            fixture.nativeElement.querySelectorAll('.pi-date-range-preset-btn')
        ) as HTMLButtonElement[];
        expect(reopenedBtns[1].classList.contains('pi-date-range-preset-btn--active')).toBe(true);
    });

    it('should enforce minDate, maxDate, and disabledDate bounds', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.componentRef.setInput('minDate', '2026-05-10');
        fixture.componentRef.setInput('maxDate', '2026-05-20');
        fixture.componentRef.setInput('disabledDate', (iso: string) => iso === '2026-05-15');
        fixture.componentInstance.writeValue({ start: '2026-05-12', end: '2026-05-14' });
        fixture.detectChanges();

        getTrigger(fixture).click();
        fixture.detectChanges();

        const beforeMin = getInMonthCell(fixture, '2026-05-09')!;
        const afterMax = getInMonthCell(fixture, '2026-05-21')!;
        const customDisabled = getInMonthCell(fixture, '2026-05-15')!;
        const allowed = getInMonthCell(fixture, '2026-05-10')!;

        expect(beforeMin.disabled).toBe(true);
        expect(beforeMin.classList.contains('pi-date-range-cell--disabled')).toBe(true);
        expect(afterMax.disabled).toBe(true);
        expect(customDisabled.disabled).toBe(true);
        expect(allowed.disabled).toBe(false);

        // Clicking disabled cells should not alter value
        beforeMin.click();
        afterMax.click();
        customDisabled.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toEqual({
            start: isoMidnight(2026, 5, 12),
            end: isoMidnight(2026, 5, 14),
        });
    });

    it('should clear selected range when clearable and not open panel on clear click', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        const rangeSpy = vi.fn();
        fixture.componentInstance.rangeChange.subscribe(rangeSpy);
        fixture.componentInstance.writeValue({ start: '2026-05-01', end: '2026-05-10' });
        fixture.detectChanges();

        const clearBtn = fixture.nativeElement.querySelector(
            '.pi-date-range-clear'
        ) as HTMLButtonElement;
        expect(clearBtn).toBeTruthy();

        clearBtn.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBeNull();
        expect(rangeSpy).toHaveBeenCalledWith(null);
        expect(getPanel(fixture)).toBeNull();
        expect(fixture.nativeElement.querySelector('.pi-date-range-clear')).toBeNull();
    });

    it('should hide clear button when clearable is false', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.componentRef.setInput('clearable', false);
        fixture.componentInstance.writeValue({ start: '2026-05-01', end: '2026-05-10' });
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.pi-date-range-clear')).toBeNull();
    });

    it('should register overlay dismissal and close on Escape or outside click', () => {
        const overlay = TestBed.inject(PiOverlayService);
        const bindSpy = vi.spyOn(overlay, 'bindDismiss');
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.detectChanges();

        getTrigger(fixture).click();
        fixture.detectChanges();
        expect(getPanel(fixture)).not.toBeNull();
        expect(bindSpy).toHaveBeenCalledTimes(1);

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        fixture.detectChanges();
        expect(getPanel(fixture)).toBeNull();

        // Re-open with ArrowDown keyboard shortcut
        getTrigger(fixture).dispatchEvent(
            new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true })
        );
        fixture.detectChanges();
        expect(getPanel(fixture)).not.toBeNull();

        // Dismiss via outside pointerdown
        document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
        fixture.detectChanges();
        expect(getPanel(fixture)).toBeNull();
    });

    it('should close on outside click and auto-close on range completion even when opened via focused input', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.componentInstance.writeValue({ start: '2026-05-01', end: '2026-05-02' });
        fixture.detectChanges();

        const startInput = fixture.nativeElement.querySelector(
            'input.pi-date-range-input'
        ) as HTMLInputElement;

        // Open by focusing the editable start input (simulating real desktop click)
        startInput.focus();
        startInput.dispatchEvent(new FocusEvent('focus'));
        fixture.detectChanges();
        expect(getPanel(fixture)).not.toBeNull();

        // Clicking outside should close cleanly and stay closed (no focus-restore reopen)
        document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
        fixture.detectChanges();
        expect(getPanel(fixture)).toBeNull();

        // Re-open via input focus, pick start date (stays open), then end date (auto-closes)
        startInput.focus();
        startInput.dispatchEvent(new FocusEvent('focus'));
        fixture.detectChanges();
        expect(getPanel(fixture)).not.toBeNull();

        getInMonthCell(fixture, '2026-05-12')!.click();
        fixture.detectChanges();
        expect(getPanel(fixture)).not.toBeNull();

        getInMonthCell(fixture, '2026-05-18')!.click();
        fixture.detectChanges();
        expect(getPanel(fixture)).toBeNull();
        expect(fixture.componentInstance.value()).toEqual({
            start: isoMidnight(2026, 5, 12),
            end: isoMidnight(2026, 5, 18),
        });
    });

    it('should prevent interaction and auto-close when disabled', () => {
        const fixture = TestBed.createComponent(PiDateRangePicker);
        fixture.detectChanges();

        getTrigger(fixture).click();
        fixture.detectChanges();
        expect(getPanel(fixture)).not.toBeNull();

        fixture.componentRef.setInput('disabled', true);
        fixture.detectChanges();

        expect(getPanel(fixture)).toBeNull();
        expect(getTrigger(fixture).getAttribute('tabindex')).toBe('-1');
        expect(getTrigger(fixture).getAttribute('aria-disabled')).toBe('true');

        getTrigger(fixture).click();
        fixture.detectChanges();
        expect(getPanel(fixture)).toBeNull();
    });

    it('should integrate with Reactive Forms (ControlValueAccessor)', () => {
        const fixture = TestBed.createComponent(DateRangeReactiveFormHost);
        fixture.detectChanges();

        const host = fixture.componentInstance;
        host.ctrl.setValue({ start: '2026-05-01', end: '2026-05-05' });
        fixture.detectChanges();
        const inputs = fixture.nativeElement.querySelectorAll(
            'input.pi-date-range-input'
        ) as NodeListOf<HTMLInputElement>;
        expect(inputs[0].value).toBe('2026-05-01');

        // Select preset updates FormControl value and marks touched
        getTrigger(fixture).click();
        fixture.detectChanges();
        (fixture.nativeElement.querySelector('.pi-date-range-preset-btn') as HTMLButtonElement).click();
        fixture.detectChanges();

        expect(host.ctrl.value).toEqual({
            start: isoMidnight(2026, 5, 4),
            end: isoMidnight(2026, 5, 15),
        });
        expect(host.ctrl.touched).toBe(true);

        // Disable via FormControl
        host.ctrl.disable();
        fixture.detectChanges();
        expect(getTrigger(fixture).classList.contains('pi-date-range-trigger--disabled')).toBe(true);
        expect(getTrigger(fixture).getAttribute('aria-disabled')).toBe('true');
    });

    it('should integrate with Angular Signal Forms ([formField])', () => {
        const fixture = TestBed.createComponent(DateRangeSignalFormHost);
        fixture.detectChanges();

        const host = fixture.componentInstance;
        const inputs = fixture.nativeElement.querySelectorAll(
            'input.pi-date-range-input'
        ) as NodeListOf<HTMLInputElement>;
        expect(inputs[0].value).toBe('2026-05-01');
        expect(inputs[1].value).toBe('2026-05-10');

        // Open and pick a new range
        getTrigger(fixture).click();
        fixture.detectChanges();
        getInMonthCell(fixture, '2026-05-03')!.click();
        fixture.detectChanges();
        getInMonthCell(fixture, '2026-05-09')!.click();
        fixture.detectChanges();

        const expected = {
            start: isoMidnight(2026, 5, 3),
            end: isoMidnight(2026, 5, 9),
        };
        expect(host.model().range).toEqual(expected);
        expect(host.rangeForm.range().value()).toEqual(expected);
        expect(host.rangeForm.range().touched()).toBe(true);

        // Clear updates signal form value to null and triggers required validation
        (fixture.nativeElement.querySelector('.pi-date-range-clear') as HTMLButtonElement).click();
        fixture.detectChanges();
        expect(host.model().range).toBeNull();
        expect(host.rangeForm.range().invalid()).toBe(true);
        expect(getTrigger(fixture).getAttribute('aria-invalid')).toBe('true');

        // Schema disabled state propagates to control
        host.isDisabled.set(true);
        fixture.detectChanges();
        expect(getTrigger(fixture).classList.contains('pi-date-range-trigger--disabled')).toBe(true);
    });
});
