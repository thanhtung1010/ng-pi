import { TestBed } from '@angular/core/testing';
import { PiCommand } from './command';
import { PiCommandService } from './command.service';

describe('PiCommand & PiCommandService', () => {
    afterEach(() => {
        const service = TestBed.inject(PiCommandService);
        service.close();
        service.clear();
    });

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

    it('should sync open state, registered groups, and action execution via PiCommandService', () => {
        const service = TestBed.inject(PiCommandService);
        let ran = false;
        const dispose = service.registerGroup('workspace', {
            label: 'Workspace',
            items: [
                {
                    id: 'deploy',
                    label: 'Deploy Production',
                    action: () => {
                        ran = true;
                    },
                },
            ],
        });

        const fixture = TestBed.createComponent(PiCommand);
        fixture.componentRef.setInput('useService', true);
        fixture.componentRef.setInput('globalShortcut', false);
        fixture.detectChanges();

        service.open();
        fixture.detectChanges();

        expect(fixture.componentInstance.open()).toBe(true);
        expect(fixture.nativeElement.textContent).toContain('Deploy Production');

        const optionBtn: HTMLButtonElement | null =
            fixture.nativeElement.querySelector('.pi-command-item');
        expect(optionBtn).toBeTruthy();
        optionBtn?.click();
        fixture.detectChanges();

        expect(ran).toBe(true);
        expect(service.isOpen()).toBe(false);
        expect(service.lastExecuted()?.id).toBe('deploy');

        dispose();
        expect(service.registeredGroups().length).toBe(0);
    });
});
