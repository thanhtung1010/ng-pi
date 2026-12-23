import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiCard } from '@ng-pi/data-display/card';
import { InputComponent } from '@ng-pi/data-entry/input';
import { objectSignal } from '@ng-pi/signal/object';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

interface IProfileState {
    name: string;
    role: string;
    score: number;
    note?: string;
}

@Component({
    selector: 'docs-signal-object-demo-page',
    imports: [
        JsonPipe,
        FormsModule,
        DemoCardComponent,
        ApiTableComponent,
        ButtonComponent,
        InputComponent,
        PiCard,
    ],
    templateUrl: './signal-object-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class SignalObjectDemoPageComponent {
    protected readonly nameInput = signal('Ada Lovelace');

    protected readonly profile = objectSignal<IProfileState>({
        name: 'Ada Lovelace',
        role: 'Architect',
        score: 10,
        note: 'Signal-first',
    });

    protected readonly profileName = this.profile.select('name');
    protected readonly profileScore = this.profile.select('score');
    protected readonly summary = this.profile.compute(
        (p) => `${p.name} — ${p.role} (${p.score} pts)`
    );

    protected readonly basicCode = `import { Component } from '@angular/core';
import { objectSignal } from '@ng-pi/signal/object';

interface Profile {
    name: string;
    role: string;
    score: number;
}

@Component({
    selector: 'app-profile-card',
    template: \`
        <h3>{{ name() }}</h3>
        <p>{{ summary() }}</p>
    \`,
})
export class ProfileCardComponent {
    readonly profile = objectSignal<Profile>({
        name: 'Ada Lovelace',
        role: 'Architect',
        score: 10,
    });

    readonly name = this.profile.select('name');
    readonly summary = this.profile.compute((p) => \`\${p.name} (\${p.role})\`);

    promote(): void {
        this.profile.patch({ role: 'Principal Architect' });
        this.profile.updateKey('score', (prev) => prev + 5);
    }
}`;

    protected readonly mutationsCode = `import { objectSignal } from '@ng-pi/signal/object';

const settings = objectSignal({ theme: 'light', compact: false, beta: true });

settings.setKey('theme', 'dark');
settings.updateKey('compact', (prev) => !prev);
settings.omit('beta');
const snapshot = settings.clone();
settings.reset();`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'value', kind: 'token', type: 'Signal<T>', defaultValue: 'initialValue', description: 'Readonly signal of the current object state.' },
        { name: 'keys', kind: 'token', type: 'Signal<(keyof T)[]>', defaultValue: '—', description: 'Computed signal of Object.keys(value()).' },
        { name: 'values', kind: 'token', type: 'Signal<T[keyof T][]>', defaultValue: '—', description: 'Computed signal of Object.values(value()).' },
        { name: 'entries', kind: 'token', type: 'Signal<[keyof T, T[keyof T]][]>', defaultValue: '—', description: 'Computed signal of Object.entries(value()).' },
        { name: 'size', kind: 'token', type: 'Signal<number>', defaultValue: '—', description: 'Computed signal tracking Object.keys(value()).length.' },
        { name: 'select(key)', kind: 'method', type: '<K extends keyof T>(key: K) => Signal<T[K]>', defaultValue: '—', description: 'Returns a computed signal for a single property.' },
        { name: 'compute(selector)', kind: 'method', type: '<U>(selector: (value: T) => U) => Signal<U>', defaultValue: '—', description: 'Returns a computed signal derived from the object.' },
        { name: 'set(next)', kind: 'method', type: '(next: T) => void', defaultValue: '—', description: 'Replaces the object with a cloned copy of next.' },
        { name: 'patch(partial)', kind: 'method', type: '(partial: Partial<T>) => void', defaultValue: '—', description: 'Merges partial properties immutably.' },
        { name: 'setKey(key, val)', kind: 'method', type: '<K extends keyof T>(key: K, val: T[K]) => void', defaultValue: '—', description: 'Updates a single key immutably.' },
        { name: 'updateKey(key, updater)', kind: 'method', type: '<K extends keyof T>(key: K, updater) => void', defaultValue: '—', description: 'Updates a single key using its previous value.' },
        { name: 'omit(...keys)', kind: 'method', type: '<K extends keyof T>(...keys: K[]) => void', defaultValue: '—', description: 'Removes one or more keys immutably.' },
        { name: 'reset()', kind: 'method', type: '() => void', defaultValue: '—', description: 'Restores the cloned initialValue.' },
        { name: 'clone()', kind: 'method', type: '() => T', defaultValue: '—', description: 'Returns a cloned snapshot of the current object.' },
    ];

    protected onApplyName(): void {
        const next = this.nameInput().trim();
        if (!next) return;
        this.profile.setKey('name', next);
    }

    protected onIncrementScore(): void {
        this.profile.updateKey('score', (prev) => prev + 5);
    }

    protected onPromoteRole(): void {
        this.profile.patch({ role: 'Principal Architect' });
    }

    protected onOmitNote(): void {
        this.profile.omit('note');
    }

    protected onReset(): void {
        this.profile.reset();
        this.nameInput.set(this.profile.value().name);
    }
}
