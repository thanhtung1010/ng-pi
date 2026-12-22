import { IPiCommandItem } from './command.types';

export function fuzzyScore(text: string, query: string): number {
    const target = text.toLowerCase();
    const q = query.toLowerCase();
    if (!q) return 1;
    if (target === q) return 1000;
    if (target.startsWith(q)) return 500;
    const idx = target.indexOf(q);
    if (idx !== -1) return 300 - idx;

    let qi = 0;
    let score = 0;
    let consecutive = 0;
    for (let ti = 0; ti < target.length && qi < q.length; ti++) {
        if (target[ti] === q[qi]) {
            qi++;
            consecutive++;
            score += 10 + consecutive * 5;
        } else {
            consecutive = 0;
        }
    }
    return qi === q.length ? score : 0;
}

export function scoreCommandItem(item: IPiCommandItem, query: string): number {
    if (!query) return 1;
    const candidates = [
        item.label,
        item.description ?? '',
        item.group ?? '',
        ...(item.keywords ?? []),
    ];
    let best = 0;
    for (const c of candidates) {
        if (!c) continue;
        const s = fuzzyScore(c, query);
        if (s > best) best = s;
    }
    return best;
}
