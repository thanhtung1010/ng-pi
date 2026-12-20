import { TestBed } from '@angular/core/testing';
import { PiTour } from './tour';

describe('PiTour', () => {
    it('should create', () => {
        const fixture = TestBed.createComponent(PiTour);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should render active step when open', () => {
        const fixture = TestBed.createComponent(PiTour);
        fixture.componentRef.setInput('steps', [
            { title: 'Welcome', description: 'First step description' },
            { title: 'Next', description: 'Second step description' },
        ]);
        fixture.componentInstance.open.set(true);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Welcome');
        fixture.componentInstance.next();
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Next');
    });
});
