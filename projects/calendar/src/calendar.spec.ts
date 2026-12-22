import { TestBed } from '@angular/core/testing';
import { PiCalendar } from './calendar';

describe('PiCalendar', () => {
    it('should render 42 day cells in month mode and select a date on click', () => {
        const fixture = TestBed.createComponent(PiCalendar);
        fixture.componentInstance.value.set(new Date(2026, 11, 15));
        fixture.detectChanges();

        const cells: NodeListOf<HTMLButtonElement> =
            fixture.nativeElement.querySelectorAll('.pi-calendar-cell');
        expect(cells.length).toBe(42);
        expect(fixture.nativeElement.querySelector('.pi-calendar-heading')?.textContent?.trim()).toBe(
            'December 2026'
        );

        const targetCell = Array.from(cells).find(
            (el) =>
                !el.classList.contains('pi-calendar-cell--outside') &&
                el.querySelector('.pi-calendar-day-num')?.textContent?.trim() === '20'
        );
        expect(targetCell).toBeTruthy();
        targetCell?.click();
        fixture.detectChanges();

        expect(fixture.componentInstance.value().getDate()).toBe(20);
        expect(fixture.componentInstance.value().getMonth()).toBe(11);
    });

    it('should switch to year mode, render 12 months, and select a month', () => {
        const fixture = TestBed.createComponent(PiCalendar);
        fixture.componentInstance.value.set(new Date(2026, 11, 10));
        fixture.detectChanges();

        const modeButtons: NodeListOf<HTMLButtonElement> =
            fixture.nativeElement.querySelectorAll('.pi-calendar-mode-btn');
        modeButtons[1].click();
        fixture.detectChanges();

        expect(fixture.componentInstance.mode()).toBe('year');
        const monthCells: NodeListOf<HTMLButtonElement> =
            fixture.nativeElement.querySelectorAll('.pi-calendar-month-cell');
        expect(monthCells.length).toBe(12);

        monthCells[2].click(); // March
        fixture.detectChanges();
        expect(fixture.componentInstance.mode()).toBe('month');
        expect(fixture.componentInstance.value().getMonth()).toBe(2);
    });

    it('should respect disabledDate predicate', () => {
        const fixture = TestBed.createComponent(PiCalendar);
        fixture.componentInstance.value.set(new Date(2026, 11, 15));
        fixture.componentRef.setInput(
            'disabledDate',
            (date: Date) => date.getDay() === 0 || date.getDay() === 6
        );
        fixture.detectChanges();

        const disabledCells = fixture.nativeElement.querySelectorAll('.pi-calendar-cell--disabled');
        expect(disabledCells.length).toBeGreaterThan(0);
    });
});
