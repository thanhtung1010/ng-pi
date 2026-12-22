import { TestBed } from '@angular/core/testing';
import { PiCommand } from './command';
import { PiCommandService } from './command.service';

describe('PiCommand & PiCommandService', () => {
    afterEach(() => {
        const service = TestBed.inject(PiCommandService);
        service.close();
        service.clear();
        document.body.querySelectorAll('.pi-command-backdrop').forEach((el) => el.remove());
        document.body.style.overflow = '';
    });

    it('should create', () => {
        const fixture = TestBed.createComponent(PiCommand);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should mount backdrop in document.body portal and display filtered items', () => {
        const fixture = TestBed.createComponent(PiCommand);
        fixture.componentRef.setInput('globalShortcut', false);
        fixture.componentRef.setInput('items', [
            { id: 'home', label: 'Go to Home', group: 'Navigation' },
            { id: 'theme', label: 'Toggle Theme', group: 'Actions' },
        ]);
        fixture.componentInstance.open.set(true);
        fixture.detectChanges();

        const backdrop = document.body.querySelector('.pi-command-backdrop') as HTMLElement | null;
        expect(backdrop).toBeTruthy();
        expect(backdrop?.parentElement).toBe(document.body);
        expect(backdrop?.dataset['piPortal']).toBe('true');
        expect(backdrop?.textContent).toContain('Go to Home');
        expect(backdrop?.textContent).toContain('Toggle Theme');
        expect(document.body.style.overflow).toBe('hidden');
    });

    it('should support keyboard navigation, clear button, and Escape close', () => {
        const fixture = TestBed.createComponent(PiCommand);
        fixture.componentRef.setInput('globalShortcut', false);
        fixture.componentRef.setInput('items', [
            { id: 'a', label: 'Alpha', group: 'Items' },
            { id: 'b', label: 'Beta', group: 'Items' },
        ]);
        const selected: string[] = [];
        fixture.componentInstance.itemSelect.subscribe((item) => selected.push(item.id));
        fixture.componentInstance.open.set(true);
        fixture.detectChanges();

        const input = document.body.querySelector('.pi-command-input') as HTMLInputElement;
        expect(input).toBeTruthy();

        input.value = 'Bet';
        input.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        const clearBtn = document.body.querySelector('.pi-command-clear-btn') as HTMLButtonElement | null;
        expect(clearBtn).toBeTruthy();
        clearBtn?.click();
        fixture.detectChanges();
        expect(input.value).toBe('');

        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown' }));
        fixture.detectChanges();
        const items = document.body.querySelectorAll('.pi-command-item');
        expect(items[1].classList.contains('pi-command-item--active')).toBe(true);

        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
        fixture.detectChanges();
        expect(selected).toEqual(['b']);
        expect(fixture.componentInstance.open()).toBe(false);
        expect(document.body.style.overflow).toBe('');
    });

    it('should close on Escape and clear query when clearOnClose is true', () => {
        const fixture = TestBed.createComponent(PiCommand);
        fixture.componentRef.setInput('globalShortcut', false);
        fixture.componentRef.setInput('items', [{ id: 'a', label: 'Alpha' }]);
        fixture.componentInstance.open.set(true);
        fixture.detectChanges();

        const input = document.body.querySelector('.pi-command-input') as HTMLInputElement;
        input.value = 'Alp';
        input.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        fixture.detectChanges();

        expect(fixture.componentInstance.open()).toBe(false);

        fixture.componentInstance.open.set(true);
        fixture.detectChanges();
        const reopenedInput = document.body.querySelector('.pi-command-input') as HTMLInputElement;
        expect(reopenedInput.value).toBe('');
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
        const backdrop = document.body.querySelector('.pi-command-backdrop');
        expect(backdrop?.textContent).toContain('Deploy Production');

        const optionBtn = document.body.querySelector('.pi-command-item') as HTMLButtonElement | null;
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
