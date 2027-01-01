import { TestBed } from '@angular/core/testing';
import { formatIsoWithOffset } from '@ng-pi/base/utils';
import { PiSchedule } from './schedule';
import {
    IPiScheduleEvent,
    IPiScheduleRangeChange,
    IPiScheduleSlotClick,
} from './schedule.types';

const ISO_OFFSET_REGEX = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/;

function makeEvent(
    id: string,
    title: string,
    year: number,
    month: number,
    day: number,
    startHour: number,
    endHour: number,
    extra: Partial<IPiScheduleEvent> = {}
): IPiScheduleEvent {
    return {
        id,
        title,
        start: new Date(year, month, day, startHour, 0),
        end: new Date(year, month, day, endHour, 0),
        ...extra,
    };
}

describe('PiSchedule', () => {
    const baseDate = new Date(2026, 4, 13); // Wed May 13 2026

    it('should create and render week view by default', () => {
        const fixture = TestBed.createComponent(PiSchedule);
        fixture.componentRef.setInput('date', baseDate);
        fixture.detectChanges();

        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.querySelectorAll('.pi-schedule-day-col').length).toBe(7);
    });

    it('should accept full ISO 8601 and YYYY-MM-DD inputs and emit full ISO 8601 with offset by default', () => {
        const fixture = TestBed.createComponent(PiSchedule);
        const ranges: IPiScheduleRangeChange[] = [];
        const slots: IPiScheduleSlotClick[] = [];
        fixture.componentInstance.rangeChange.subscribe((r) => ranges.push(r));
        fixture.componentInstance.slotClick.subscribe((s) => slots.push(s));

        const startIso = formatIsoWithOffset(new Date(2026, 4, 13, 10, 0, 0));
        const endIso = formatIsoWithOffset(new Date(2026, 4, 13, 12, 0, 0));
        fixture.componentRef.setInput('date', '2026-05-13');
        fixture.componentRef.setInput('events', [
            {
                id: 'iso-1',
                title: 'ISO Event',
                start: startIso,
                end: endIso,
            },
        ]);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelectorAll('.pi-schedule-event').length).toBe(1);
        expect(ranges.length).toBeGreaterThan(0);
        const latestRange = ranges[ranges.length - 1];
        expect(latestRange.start).toMatch(ISO_OFFSET_REGEX);
        expect(latestRange.end).toMatch(ISO_OFFSET_REGEX);

        // Click a slot and verify full ISO 8601 Date-Time emission
        const firstSlot = fixture.nativeElement.querySelector(
            '.pi-schedule-slot'
        ) as HTMLElement;
        firstSlot.click();
        fixture.detectChanges();
        expect(slots.length).toBe(1);
        expect(slots[0].date).toMatch(ISO_OFFSET_REGEX);
        expect(slots[0].allDay).toBe(false);

        // Navigating emits full ISO 8601 date string on model
        const nextBtn = fixture.nativeElement.querySelectorAll(
            '.pi-schedule-icon-btn'
        )[1] as HTMLButtonElement;
        nextBtn.click();
        fixture.detectChanges();
        expect(fixture.componentInstance.date()).toMatch(ISO_OFFSET_REGEX);
    });

    it('should emit calendar YYYY-MM-DD when valueFormat is date', () => {
        const fixture = TestBed.createComponent(PiSchedule);
        const ranges: IPiScheduleRangeChange[] = [];
        const slots: IPiScheduleSlotClick[] = [];
        fixture.componentInstance.rangeChange.subscribe((r) => ranges.push(r));
        fixture.componentInstance.slotClick.subscribe((s) => slots.push(s));

        fixture.componentRef.setInput('valueFormat', 'date');
        fixture.componentRef.setInput('date', '2026-05-13T09:00:00+07:00');
        fixture.detectChanges();

        const latestRange = ranges[ranges.length - 1];
        expect(latestRange.start).toMatch(/^\d{4}-\d{2}-\d{2}$/);
        expect(latestRange.end).toMatch(/^\d{4}-\d{2}-\d{2}$/);

        const firstSlot = fixture.nativeElement.querySelector(
            '.pi-schedule-slot'
        ) as HTMLElement;
        firstSlot.click();
        fixture.detectChanges();
        expect(slots[0].date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    });

    it('should partition overlapping events side-by-side in week view', () => {
        const fixture = TestBed.createComponent(PiSchedule);
        fixture.componentRef.setInput('date', baseDate);
        fixture.componentRef.setInput('events', [
            makeEvent('1', 'Design Review', 2026, 4, 13, 10, 12),
            makeEvent('2', 'API Sync', 2026, 4, 13, 11, 13),
        ]);
        fixture.detectChanges();

        const events: NodeListOf<HTMLElement> =
            fixture.nativeElement.querySelectorAll('.pi-schedule-event');
        expect(events.length).toBe(2);
        expect(events[0].style.width).toBe('50%');
        expect(events[1].style.width).toBe('50%');
        expect(events[0].style.left).toBe('0%');
        expect(events[1].style.left).toBe('50%');
    });

    it('should switch between day, month, and agenda views and emit events', () => {
        const fixture = TestBed.createComponent(PiSchedule);
        fixture.componentRef.setInput('date', baseDate);
        fixture.componentRef.setInput('events', [
            makeEvent('1', 'Standup', 2026, 4, 13, 9, 10, { category: 'Team' }),
            makeEvent('2', 'Release', 2026, 4, 13, 0, 23, { allDay: true }),
            makeEvent('3', 'Retro', 2026, 4, 13, 14, 15),
            makeEvent('4', 'Planning', 2026, 4, 13, 16, 17),
            makeEvent('5', 'Demo', 2026, 4, 13, 18, 19),
        ]);
        const clickedEvents: IPiScheduleEvent[] = [];
        fixture.componentInstance.eventClick.subscribe((ev) => clickedEvents.push(ev));
        fixture.detectChanges();

        // All-day banner renders
        expect(fixture.nativeElement.querySelectorAll('.pi-schedule-allday-pill').length).toBe(1);

        // Switch to month view
        const tabs: NodeListOf<HTMLButtonElement> =
            fixture.nativeElement.querySelectorAll('.pi-schedule-view-btn');
        tabs[2].click(); // Month
        fixture.detectChanges();
        expect(fixture.componentInstance.view()).toBe('month');
        expect(fixture.nativeElement.querySelector('.pi-schedule-more-btn')?.textContent?.trim()).toBe(
            '+2 more'
        );

        // Open overflow popover
        (fixture.nativeElement.querySelector('.pi-schedule-more-btn') as HTMLButtonElement).click();
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.pi-schedule-overflow-popover')).toBeTruthy();

        // Switch to agenda view
        tabs[3].click(); // Agenda
        fixture.detectChanges();
        expect(fixture.componentInstance.view()).toBe('agenda');
        const agendaItems = fixture.nativeElement.querySelectorAll('.pi-schedule-agenda-item');
        expect(agendaItems.length).toBe(5);
        agendaItems[0].click();
        expect(clickedEvents.length).toBe(1);
    });

    it('should show empty state in agenda view when no events exist', () => {
        const fixture = TestBed.createComponent(PiSchedule);
        fixture.componentRef.setInput('date', baseDate);
        fixture.componentInstance.view.set('agenda');
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.pi-schedule-empty')).toBeTruthy();
    });
});
