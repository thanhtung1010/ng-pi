import { JsonPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { BadgeComponent } from '@ng-pi/data-display/badge';
import { PiCard } from '@ng-pi/data-display/card';
import { InputComponent } from '@ng-pi/data-entry/input';
import { arraySignal } from '@ng-pi/signal/array';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

interface IDemoTask {
    id: number;
    title: string;
    done: boolean;
    tags: string[];
}

@Component({
    selector: 'docs-signal-array-demo-page',
    imports: [
        JsonPipe,
        FormsModule,
        TranslatePipe,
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
    protected readonly selectedIndex = signal<number>(-1);
    protected readonly mutatedCloneSnapshot = signal<IDemoTask | null>(null);
    protected readonly indexPresets: readonly number[] = [-2, -1, 0, 1, 2, 5];

    protected readonly tasks = arraySignal<IDemoTask>([
        { id: 1, title: 'Create @ng-pi/signal package', done: true, tags: ['core'] },
        { id: 2, title: 'Add arraySignal reactive queries', done: true, tags: ['signals'] },
        { id: 3, title: 'Add at() selector with optional clone', done: false, tags: ['immutable'] },
    ]);

    protected readonly completedTasks = this.tasks.filter((task) => task.done);
    protected readonly pendingTasks = this.tasks.filter((task) => !task.done);
    protected readonly hasPending = this.tasks.some((task) => !task.done);
    protected readonly taskTitles = this.tasks.map((task) => task.title);
    protected readonly taskTitlesText = computed(() => this.taskTitles().join(' · ') || '—');
    protected readonly topTwo = this.tasks.slice(0, 2);

    /** Default reference selector (preserves Object.is memoization) */
    protected readonly refSelectedTask = this.tasks.at(this.selectedIndex);
    /** Opt-in deep-cloning selector (safe for local draft mutations) */
    protected readonly clonedSelectedTask = this.tasks.at(this.selectedIndex, { clone: true });
    protected readonly lastTask = this.tasks.at(-1);

    protected readonly sourceTaskAtSelected = computed<IDemoTask | undefined>(() => {
        const items = this.tasks.items();
        const raw = this.selectedIndex();
        if (!Number.isFinite(raw) || items.length === 0) return undefined;
        const truncated = Math.trunc(raw);
        const normalized = truncated < 0 ? items.length + truncated : truncated;
        return normalized >= 0 && normalized < items.length ? items[normalized] : undefined;
    });

    protected readonly isSameReference = computed(() => {
        const ref = this.refSelectedTask();
        const source = this.sourceTaskAtSelected();
        return ref !== undefined && Object.is(ref, source);
    });

    protected readonly isCloneIsolated = computed(() => {
        const cloned = this.clonedSelectedTask();
        const source = this.sourceTaskAtSelected();
        return cloned !== undefined && !Object.is(cloned, source);
    });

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

    protected readonly atCode = `import { signal } from '@angular/core';
import { arraySignal } from '@ng-pi/signal/array';

const tasks = arraySignal([
    { id: 1, title: 'Design', tags: ['ui'] },
    { id: 2, title: 'Build', tags: ['core'] },
    { id: 3, title: 'Ship', tags: ['release'] },
]);

// 1. Default reference mode (clone: false) — preserves Object.is memoization
const activeIndex = signal(-1);
const activeTask = tasks.at(activeIndex); // exact reference to tasks.items()[2]
const missing = tasks.at(99);             // undefined

// 2. Opt-in clone mode ({ clone: true }) — isolated draft copy for forms/modals
const editableDraft = tasks.at(activeIndex, { clone: true });
const draft = editableDraft();
if (draft) {
    draft.title = 'Local draft edit';
    draft.tags.push('draft');
}
// tasks.items()[2].title is still 'Ship' and tags is still ['release']!`;

    protected readonly queryCode = `import { arraySignal } from '@ng-pi/signal/array';

const numbers = arraySignal([3, 1, 4, 1, 5]);

const evens = numbers.filter((n) => n % 2 === 0);
const firstLarge = numbers.find((n) => n > 3);
const hasZero = numbers.some((n) => n === 0);
const doubled = numbers.map((n) => n * 2);
const head = numbers.slice(0, 3);
const tail = numbers.at(-1);

numbers.sort((a, b) => a - b);
numbers.updateAt(0, 10);
numbers.remove((n) => n === 1);`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'items', kind: 'token', type: 'Signal<T[]>', defaultValue: '[]', description: 'SIGNAL.ARRAY.API.ITEMS' },
        { name: 'length', kind: 'token', type: 'Signal<number>', defaultValue: '0', description: 'SIGNAL.ARRAY.API.LENGTH' },
        { name: 'isEmpty', kind: 'token', type: 'Signal<boolean>', defaultValue: 'true', description: 'SIGNAL.ARRAY.API.IS_EMPTY' },
        { name: 'set(items)', kind: 'method', type: '(items: T[]) => void', defaultValue: '—', description: 'SIGNAL.ARRAY.API.SET' },
        { name: 'push(...items)', kind: 'method', type: '(...items: T[]) => void', defaultValue: '—', description: 'SIGNAL.ARRAY.API.PUSH' },
        { name: 'unshift(...items)', kind: 'method', type: '(...items: T[]) => void', defaultValue: '—', description: 'SIGNAL.ARRAY.API.UNSHIFT' },
        { name: 'pop()', kind: 'method', type: '() => T | undefined', defaultValue: '—', description: 'SIGNAL.ARRAY.API.POP' },
        { name: 'shift()', kind: 'method', type: '() => T | undefined', defaultValue: '—', description: 'SIGNAL.ARRAY.API.SHIFT' },
        { name: 'remove(predicate)', kind: 'method', type: '(predicate) => void', defaultValue: '—', description: 'SIGNAL.ARRAY.API.REMOVE' },
        { name: 'updateAt(index, item)', kind: 'method', type: '(index: number, newItem: T) => void', defaultValue: '—', description: 'SIGNAL.ARRAY.API.UPDATE_AT' },
        { name: 'sort(compareFn?)', kind: 'method', type: '(compareFn?) => void', defaultValue: '—', description: 'SIGNAL.ARRAY.API.SORT' },
        { name: 'clear()', kind: 'method', type: '() => void', defaultValue: '—', description: 'SIGNAL.ARRAY.API.CLEAR' },
        { name: 'clone()', kind: 'method', type: '() => T[]', defaultValue: '—', description: 'SIGNAL.ARRAY.API.CLONE' },
        { name: 'at(index, options?)', kind: 'method', type: '(index: number | Signal<number>, options?: PiArrayAtOptions) => Signal<T | undefined>', defaultValue: '{ clone: false }', description: 'SIGNAL.ARRAY.API.AT' },
        { name: 'filter(predicate)', kind: 'method', type: '(predicate) => Signal<T[]>', defaultValue: '—', description: 'SIGNAL.ARRAY.API.FILTER' },
        { name: 'find(predicate)', kind: 'method', type: '(predicate) => Signal<T | undefined>', defaultValue: '—', description: 'SIGNAL.ARRAY.API.FIND' },
        { name: 'some(predicate)', kind: 'method', type: '(predicate) => Signal<boolean>', defaultValue: '—', description: 'SIGNAL.ARRAY.API.SOME' },
        { name: 'map(mapper)', kind: 'method', type: '(mapper) => Signal<U[]>', defaultValue: '—', description: 'SIGNAL.ARRAY.API.MAP' },
        { name: 'slice(start?, end?)', kind: 'method', type: '(start?, end?) => Signal<T[]>', defaultValue: '—', description: 'SIGNAL.ARRAY.API.SLICE' },
    ];

    protected onSelectIndex(index: number): void {
        this.selectedIndex.set(index);
        this.mutatedCloneSnapshot.set(null);
    }

    protected onMutateClonedOutput(): void {
        const picked = this.clonedSelectedTask();
        if (!picked) {
            this.mutatedCloneSnapshot.set(null);
            return;
        }
        picked.title = `[Mutated Draft] ${picked.title}`;
        picked.done = !picked.done;
        picked.tags.push('draft');
        this.mutatedCloneSnapshot.set({ ...picked, tags: [...picked.tags] });
    }

    protected onAddTask(): void {
        const title = this.draftTitle().trim();
        if (!title) return;
        this.tasks.push({ id: this.nextId++, title, done: false, tags: ['custom'] });
        this.draftTitle.set('');
        this.mutatedCloneSnapshot.set(null);
    }

    protected onToggleTask(index: number, task: IDemoTask): void {
        this.tasks.updateAt(index, { ...task, done: !task.done, tags: [...task.tags] });
        this.mutatedCloneSnapshot.set(null);
    }

    protected onRemoveTask(id: number): void {
        this.tasks.remove((task) => task.id === id);
        this.mutatedCloneSnapshot.set(null);
    }

    protected onSortByTitle(): void {
        this.tasks.sort((a, b) => a.title.localeCompare(b.title));
        this.mutatedCloneSnapshot.set(null);
    }

    protected onPopTask(): void {
        this.tasks.pop();
        this.mutatedCloneSnapshot.set(null);
    }

    protected onClearTasks(): void {
        this.tasks.clear();
        this.mutatedCloneSnapshot.set(null);
    }

    protected onResetDemo(): void {
        this.tasks.set([
            { id: 1, title: 'Create @ng-pi/signal package', done: true, tags: ['core'] },
            { id: 2, title: 'Add arraySignal reactive queries', done: true, tags: ['signals'] },
            { id: 3, title: 'Add at() selector with optional clone', done: false, tags: ['immutable'] },
        ]);
        this.selectedIndex.set(-1);
        this.mutatedCloneSnapshot.set(null);
    }
}
