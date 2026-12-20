import { Injectable, computed, signal } from '@angular/core';
import { IPiCommandGroup, IPiCommandItem } from './command.types';

interface ICommandRegistration {
    readonly id: string;
    readonly group?: IPiCommandGroup;
    readonly items?: readonly IPiCommandItem[];
}

@Injectable({ providedIn: 'root' })
export class PiCommandService {
    private readonly _open = signal(false);
    private readonly _query = signal('');
    private readonly _registrations = signal<readonly ICommandRegistration[]>([]);
    private readonly _lastExecuted = signal<IPiCommandItem | null>(null);

    readonly isOpen = this._open.asReadonly();
    readonly query = this._query.asReadonly();
    readonly lastExecuted = this._lastExecuted.asReadonly();

    readonly registeredGroups = computed<readonly IPiCommandGroup[]>(() =>
        this._registrations()
            .map((entry) => entry.group)
            .filter((group): group is IPiCommandGroup => Boolean(group))
    );

    readonly registeredItems = computed<readonly IPiCommandItem[]>(() =>
        this._registrations().flatMap((entry) => entry.items ?? [])
    );

    open(initialQuery?: string): void {
        if (initialQuery !== undefined) {
            this._query.set(initialQuery);
        }
        this._open.set(true);
    }

    close(): void {
        this._open.set(false);
        this._query.set('');
    }

    toggle(): void {
        if (this._open()) {
            this.close();
        } else {
            this.open();
        }
    }

    setQuery(query: string): void {
        this._query.set(query);
    }

    registerGroup(id: string, group: IPiCommandGroup): () => void {
        this._upsert({ id, group });
        return () => this.unregister(id);
    }

    registerItems(id: string, items: readonly IPiCommandItem[]): () => void {
        this._upsert({ id, items });
        return () => this.unregister(id);
    }

    unregister(id: string): void {
        this._registrations.update((list) => list.filter((entry) => entry.id !== id));
    }

    execute(item: IPiCommandItem): void {
        if (item.disabled) return;
        this._lastExecuted.set(item);
        item.action?.();
    }

    clear(): void {
        this._registrations.set([]);
        this._lastExecuted.set(null);
    }

    private _upsert(registration: ICommandRegistration): void {
        this._registrations.update((list) => {
            const exists = list.some((entry) => entry.id === registration.id);
            if (exists) {
                return list.map((entry) =>
                    entry.id === registration.id ? registration : entry
                );
            }
            return [...list, registration];
        });
    }
}
