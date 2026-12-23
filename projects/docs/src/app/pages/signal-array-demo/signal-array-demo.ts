import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ButtonComponent } from '@ng-pi/base/button';
import { BadgeComponent } from '@ng-pi/data-display/badge';
import { PiCard } from '@ng-pi/data-display/card';
import { InputComponent } from '@ng-pi/data-entry/input';
import { arraySignal } from '@ng-pi/signal/array';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

interface IDemoTask {
    readonly id: number;
    readonly title: string;
    readonly done: boolean;
}

@Component({
    selector: 'docs-signal-array-demo-page',
    imports: [
        FormsModule,
        DemoCardComponent,
        ApiTableComponent,
        ButtonComponent,
        InputComponent,
        BadgeComponent,
        PiCard,
    ],
    templateUrl: './signal-array-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: { class: 'block' },
})
export class SignalArrayDemoPageComponent {
    private nextId = 4;

    protected readonly draftTitle = signal('');
    protected readonly tasks = arraySignal<IDemoTask>([
        { id: 1, title: 'Create @ng-pi/signal package', done: true },
        { id: 2, title: 'Add arraySignal reactive queries', done: true },
        { id: 3, title: 'Build interactive docs demo', done: false },
    ]);

    protected readonly completedTasks = this.tasks.filter((task) => task.done);
    protected readonly pendingTasks = this.tasks.filter((task) => !task.done);
    protected readonly hasPending = this.tasks.some((task) => !task.done);
    protected readonly taskTitles = this.tasks.map((task) => task.title);
    protected readonly topTwo = this.tasks.slice(0, 2);

    protected readonly basicCode = `import { Component } from '@angular/core';
import { arraySignal } from '@ng-pi/signal/array';

interface Task {
    readonly id: number;
    readonly title: string;
    readonly done: boolean;
}

@Component({
    selector: 'app-task-list',
    template: \`
        <p>Total: {{ tasks.length() }} · Empty: {{ tasks.isEmpty() }}</p>
        <p>Completed: {{ completed().length }}</p>
    \`,
})
export class TaskListComponent {
    readonly tasks = arraySignal<Task>([
        { id: 1, title: 'Learn Signals', done: true },
        { id: 2, title: 'Ship with @ng-pi/signal', done: false },
    ]);

    readonly completed = this.tasks.filter((t) => t.done);

    addTask(title: string): void {
        this.tasks.push({ id: Date.now(), title, done: false });
    }
}`;

    protected readonly queryCode = `import { arraySignal } from '@ng-pi/signal/array';

const numbers = arraySignal([3, 1, 4, 1, 5]);

const evens = numbers.filter((n) => n % 2 === 0);
const firstLarge = numbers.find((n) => n > 3);
const hasZero = numbers.some((n) => n === 0);
const doubled = numbers.map((n) => n * 2);
const head = numbers.slice(0, 3);

numbers.sort((a, b) => a - b);
numbers.updateAt(0, 10);
numbers.remove((n) => n === 1);`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'items', kind: 'token', type: 'Signal<T[]>', defaultValue: '[]', description: 'Readonly signal of the current array items.' },
        { name: 'length', kind: 'token', type: 'Signal<number>', defaultValue: '0', description: 'Computed signal tracking items().length.' },
        { name: 'isEmpty', kind: 'token', type: 'Signal<boolean>', defaultValue: 'true', description: 'Computed signal tracking items().length === 0.' },
        { name: 'set(items)', kind: 'method', type: '(items: T[]) => void', defaultValue: '—', description: 'Replaces the array with a shallow copy of items.' },
        { name: 'push(...items)', kind: 'method', type: '(...items: T[]) => void', defaultValue: '—', description: 'Appends one or more items immutably.' },
        { name: 'unshift(...items)', kind: 'method', type: '(...items: T[]) => void', defaultValue: '—', description: 'Prepends one or more items immutably.' },
        { name: 'pop()', kind: 'method', type: '() => T | undefined', defaultValue: '—', description: 'Removes and returns the last item, or undefined if empty.' },
        { name: 'shift()', kind: 'method', type: '() => T | undefined', defaultValue: '—', description: 'Removes and returns the first item, or undefined if empty.' },
        { name: 'remove(predicate)', kind: 'method', type: '(predicate) => void', defaultValue: '—', description: 'Removes all items matching predicate(item, index).' },
        { name: 'updateAt(index, item)', kind: 'method', type: '(index: number, newItem: T) => void', defaultValue: '—', description: 'Replaces the item at index if within bounds.' },
        { name: 'sort(compareFn?)', kind: 'method', type: '(compareFn?) => void', defaultValue: '—', description: 'Sorts a copy of the array using compareFn.' },
        { name: 'clear()', kind: 'method', type: '() => void', defaultValue: '—', description: 'Resets the array to [].' },
        { name: 'clone()', kind: 'method', type: '() => T[]', defaultValue: '—', description: 'Returns a shallow copy of the current array.' },
        { name: 'filter(predicate)', kind: 'method', type: '(predicate) => Signal<T[]>', defaultValue: '—', description: 'Returns a computed signal of matching items.' },
        { name: 'find(predicate)', kind: 'method', type: '(predicate) => Signal<T | undefined>', defaultValue: '—', description: 'Returns a computed signal of the first matching item.' },
        { name: 'some(predicate)', kind: 'method', type: '(predicate) => Signal<boolean>', defaultValue: '—', description: 'Returns a computed signal indicating whether any item matches.' },
        { name: 'map(mapper)', kind: 'method', type: '(mapper) => Signal<U[]>', defaultValue: '—', description: 'Returns a computed signal of mapped items.' },
        { name: 'slice(start?, end?)', kind: 'method', type: '(start?, end?) => Signal<T[]>', defaultValue: '—', description: 'Returns a computed signal of a sliced subarray.' },
    ];

    protected onAddTask(): void {
        const title = this.draftTitle().trim();
        if (!title) return;
        this.tasks.push({ id: this.nextId++, title, done: false });
        this.draftTitle.set('');
    }

    protected onToggleTask(index: number, task: IDemoTask): void {
        this.tasks.updateAt(index, { ...task, done: !task.done });
    }

    protected onRemoveTask(id: number): void {
        this.tasks.remove((task) => task.id === id);
    }

    protected onSortByTitle(): void {
        this.tasks.sort((a, b) => a.title.localeCompare(b.title));
    }

    protected onPopTask(): void {
        this.tasks.pop();
    }

    protected onClearTasks(): void {
        this.tasks.clear();
    }

    protected onResetDemo(): void {
        this.tasks.set([
            { id: 1, title: 'Create @ng-pi/signal package', done: true },
            { id: 2, title: 'Add arraySignal reactive queries', done: true },
            { id: 3, title: 'Build interactive docs demo', done: false },
        ]);
    }
}
