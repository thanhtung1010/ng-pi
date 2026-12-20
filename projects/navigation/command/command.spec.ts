import { TestBed } from '@angular/core/testing';
import { PiCommand } from './command';

describe('PiCommand', () => {
    it('should create', () => {
        const fixture = TestBed.createComponent(PiCommand);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should open and display filtered items', () => {
        const fixture = TestBed.createComponent(PiCommand);
        fixture.componentRef.setInput('items', [
            { id: 'home', label: 'Go to Home', group: 'Navigation' },
            { id: 'theme', label: 'Toggle Theme', group: 'Actions' },
        ]);
        fixture.componentInstance.open.set(true);
        fixture.detectChanges();
        expect(fixture.nativeElement.textContent).toContain('Go to Home');
        expect(fixture.nativeElement.textContent).toContain('Toggle Theme');
    });
});
