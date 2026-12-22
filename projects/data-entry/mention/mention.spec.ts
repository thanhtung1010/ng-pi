import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { FormField, form } from '@angular/forms/signals';
import { PiMention, PiMentionOptionDirective } from './mention';
import { IPiMentionOption } from './mention.types';

const USERS: readonly IPiMentionOption[] = [
    { value: 'alice', label: 'Alice Nguyen', description: 'Lead' },
    { value: 'bob', label: 'Bob Tran', disabled: true },
    { value: 'charlie', label: 'Charlie Pham' },
    { value: 'frontend', label: 'Frontend Team' },
];

function triggerInput(
    el: HTMLTextAreaElement | HTMLInputElement,
    value: string,
    caret: number = value.length
): void {
    el.value = value;
    el.setSelectionRange(caret, caret);
    el.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('PiMention', () => {
    it('should create', () => {
        const fixture = TestBed.createComponent(PiMention);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should writeValue to the model and support CVA disabled state', () => {
        const fixture = TestBed.createComponent(PiMention);
        fixture.componentInstance.writeValue('Hello @alice');
        fixture.componentInstance.setDisabledState(true);
        fixture.detectChanges();
        expect(fixture.componentInstance.value()).toBe('Hello @alice');
        const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
        expect(textarea.disabled).toBe(true);
    });

    it('should detect @ and multi-prefix triggers, filter options, and emit searchChange', () => {
        const fixture = TestBed.createComponent(PiMention);
        const searches: Array<{ prefix: string; query: string }> = [];
        fixture.componentRef.setInput('options', USERS);
        fixture.componentRef.setInput('prefix', ['@', '#']);
        fixture.componentInstance.searchChange.subscribe((e) => searches.push(e));
        fixture.detectChanges();

        const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
        triggerInput(textarea, 'Hi @ch');
        fixture.detectChanges();

        let options = fixture.nativeElement.querySelectorAll('[role="option"]');
        expect(options.length).toBe(1);
        expect(options[0].textContent).toContain('Charlie Pham');
        expect(searches[searches.length - 1]).toEqual({ prefix: '@', query: 'ch' });

        triggerInput(textarea, 'Channel #fr');
        fixture.detectChanges();

        options = fixture.nativeElement.querySelectorAll('[role="option"]');
        expect(options.length).toBe(1);
        expect(options[0].textContent).toContain('Frontend Team');
        expect(searches[searches.length - 1]).toEqual({ prefix: '#', query: 'fr' });
    });

    it('should skip disabled options and insert mid-text mention with caret restoration', async () => {
        const fixture = TestBed.createComponent(PiMention);
        fixture.componentRef.setInput('options', USERS);
        fixture.detectChanges();

        const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
        const text = 'Hello @ world';
        triggerInput(textarea, text, 7);
        fixture.detectChanges();

        // Active starts on Alice (0). ArrowDown skips disabled Bob (1) -> lands on Charlie (2)
        textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true, cancelable: true }));
        fixture.detectChanges();

        textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
        fixture.detectChanges();
        await Promise.resolve();

        expect(fixture.componentInstance.value()).toBe('Hello @charlie  world');
        expect(textarea.selectionStart).toBe('Hello @charlie '.length);
        expect(fixture.nativeElement.querySelector('[role="listbox"]')).toBeNull();
    });

    it('should insert mention on Tab key', async () => {
        const fixture = TestBed.createComponent(PiMention);
        fixture.componentRef.setInput('options', USERS);
        fixture.componentRef.setInput('split', '');
        fixture.detectChanges();

        const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
        triggerInput(textarea, '@al');
        fixture.detectChanges();

        textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true }));
        fixture.detectChanges();
        await Promise.resolve();

        expect(fixture.componentInstance.value()).toBe('@alice');
    });

    it('should dismiss dropdown on Escape without modifying text', () => {
        const fixture = TestBed.createComponent(PiMention);
        const openEvents: boolean[] = [];
        fixture.componentRef.setInput('options', USERS);
        fixture.componentInstance.openChange.subscribe((v) => openEvents.push(v));
        fixture.detectChanges();

        const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
        triggerInput(textarea, 'Ping @al');
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('[role="listbox"]')).toBeTruthy();

        textarea.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('[role="listbox"]')).toBeNull();
        expect(fixture.componentInstance.value()).toBe('Ping @al');
        expect(openEvents).toEqual([true, false]);
    });

    it('should render loading and empty states', () => {
        const fixture = TestBed.createComponent(PiMention);
        fixture.componentRef.setInput('options', USERS);
        fixture.componentRef.setInput('loading', true);
        fixture.componentRef.setInput('notFoundContent', 'Nothing here');
        fixture.detectChanges();

        const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
        triggerInput(textarea, '@zzz');
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.pi-mention-loading')).toBeTruthy();

        fixture.componentRef.setInput('loading', false);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('.pi-mention-empty')?.textContent).toContain(
            'Nothing here'
        );
    });

    it('should support custom piMentionOption template', () => {
        @Component({
            imports: [PiMention, PiMentionOptionDirective],
            template: `
                <pi-mention [options]="options">
                    <ng-template piMentionOption let-opt let-prefix="prefix">
                        <span class="custom-opt">{{ prefix }}{{ opt.value }} — custom</span>
                    </ng-template>
                </pi-mention>
            `,
        })
        class TemplateHostComponent {
            readonly options = USERS;
        }

        const fixture = TestBed.createComponent(TemplateHostComponent);
        fixture.detectChanges();
        const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
        triggerInput(textarea, '@al');
        fixture.detectChanges();

        const custom = fixture.nativeElement.querySelector('.custom-opt') as HTMLElement | null;
        expect(custom?.textContent).toContain('@alice — custom');
    });

    it('should integrate with ReactiveForms FormControl (CVA)', () => {
        @Component({
            imports: [PiMention, ReactiveFormsModule],
            template: `<pi-mention [formControl]="ctrl" [options]="options" />`,
        })
        class CvaHostComponent {
            readonly ctrl = new FormControl('Initial');
            readonly options = USERS;
        }

        const fixture = TestBed.createComponent(CvaHostComponent);
        fixture.detectChanges();
        const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
        expect(textarea.value).toBe('Initial');

        triggerInput(textarea, 'Updated @alice');
        fixture.detectChanges();
        expect(fixture.componentInstance.ctrl.value).toBe('Updated @alice');
    });

    it('should integrate with Angular Signal Forms [formField]', () => {
        @Component({
            imports: [PiMention, FormField],
            template: `<pi-mention [formField]="modelForm.note" [options]="options" />`,
        })
        class SignalFormHostComponent {
            readonly model = signal({ note: 'Hello team' });
            readonly modelForm = form(this.model);
            readonly options = USERS;
        }

        const fixture = TestBed.createComponent(SignalFormHostComponent);
        fixture.detectChanges();

        const textarea = fixture.nativeElement.querySelector('textarea') as HTMLTextAreaElement;
        expect(textarea.value).toBe('Hello team');

        triggerInput(textarea, 'Hi @bob');
        fixture.detectChanges();
        expect(fixture.componentInstance.model().note).toBe('Hi @bob');
    });
});
