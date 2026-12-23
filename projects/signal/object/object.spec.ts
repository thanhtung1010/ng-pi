import { objectSignal } from './object';

interface UserState {
    name: string;
    role: string;
    count: number;
    nickname?: string;
}

describe('objectSignal', () => {
    it('initializes with cloned initialValue and exposes keys, values, entries', () => {
        const initial: UserState = { name: 'Ada', role: 'Admin', count: 1 };
        const user = objectSignal(initial);
        initial.name = 'Mutated';

        expect(user.value()).toEqual({ name: 'Ada', role: 'Admin', count: 1 });
        expect(user.keys()).toEqual(['name', 'role', 'count']);
        expect(user.values()).toEqual(['Ada', 'Admin', 1]);
        expect(user.entries()).toEqual([
            ['name', 'Ada'],
            ['role', 'Admin'],
            ['count', 1],
        ]);
    });

    it('supports reactive select and compute selectors', () => {
        const user = objectSignal<UserState>({ name: 'Ada', role: 'Admin', count: 2 });
        const name = user.select('name');
        const summary = user.compute((u) => `${u.name} (${u.role}) #${u.count}`);

        expect(name()).toBe('Ada');
        expect(summary()).toBe('Ada (Admin) #2');

        user.setKey('name', 'Grace');
        expect(name()).toBe('Grace');
        expect(summary()).toBe('Grace (Admin) #2');
    });

    it('supports set, patch, setKey, updateKey, omit, reset, and clone', () => {
        const user = objectSignal<UserState>({
            name: 'Ada',
            role: 'Admin',
            count: 1,
            nickname: 'A',
        });

        user.patch({ role: 'Owner' });
        expect(user.value().role).toBe('Owner');

        user.updateKey('count', (c) => c + 4);
        expect(user.value().count).toBe(5);

        user.omit('nickname');
        expect('nickname' in user.value()).toBe(false);
        expect(user.keys()).toEqual(['name', 'role', 'count']);

        const snapshot = user.clone();
        snapshot.name = 'Changed';
        expect(user.value().name).toBe('Ada');

        user.set({ name: 'Linus', role: 'Maintainer', count: 10 });
        expect(user.value()).toEqual({ name: 'Linus', role: 'Maintainer', count: 10 });

        user.reset();
        expect(user.value()).toEqual({
            name: 'Ada',
            role: 'Admin',
            count: 1,
            nickname: 'A',
        });
    });

    it('updates size reactively across set, patch, setKey, omit, and reset', () => {
        const user = objectSignal<UserState>({ name: 'Ada', role: 'Admin', count: 1 });
        expect(user.size()).toBe(3);

        user.setKey('nickname', 'A');
        expect(user.size()).toBe(4);

        user.patch({ role: 'Owner' });
        expect(user.size()).toBe(4);

        user.omit('nickname', 'role');
        expect(user.size()).toBe(2);

        user.set({ name: 'Linus', role: 'Maintainer', count: 10, nickname: 'L' });
        expect(user.size()).toBe(4);

        user.reset();
        expect(user.size()).toBe(3);
    });
});
