import {
    DEFAULT_DESCRIPTIONS_COLUMNS,
    MAX_DESCRIPTIONS_COLUMNS,
    MIN_DESCRIPTIONS_COLUMNS,
} from './descriptions.constant';
import {
    IPiResolvedDescriptionsColumns,
    PiDescriptionsColumn,
} from './descriptions.types';

export function clampDescriptionsColumn(value: number | undefined, fallback: number): number {
    if (value === undefined || !Number.isFinite(value)) {
        return fallback;
    }
    return Math.min(
        MAX_DESCRIPTIONS_COLUMNS,
        Math.max(MIN_DESCRIPTIONS_COLUMNS, Math.round(value))
    );
}

export function resolveDescriptionsColumns(
    column: PiDescriptionsColumn
): IPiResolvedDescriptionsColumns {
    if (typeof column === 'number') {
        const clamped = clampDescriptionsColumn(column, DEFAULT_DESCRIPTIONS_COLUMNS);
        if (clamped === 1) {
            return { xs: 1, sm: 1, md: 1, lg: 1, xl: 1 };
        }
        if (clamped === 2) {
            return { xs: 1, sm: 2, md: 2, lg: 2, xl: 2 };
        }
        if (clamped === 3) {
            return { xs: 1, sm: 2, md: 2, lg: 3, xl: 3 };
        }
        return {
            xs: 1,
            sm: 2,
            md: Math.min(3, clamped),
            lg: clamped,
            xl: clamped,
        };
    }

    const xs = clampDescriptionsColumn(column.xs, 1);
    const sm = clampDescriptionsColumn(column.sm, xs);
    const md = clampDescriptionsColumn(column.md, sm);
    const lg = clampDescriptionsColumn(column.lg, md);
    const xl = clampDescriptionsColumn(column.xl, lg);
    return { xs, sm, md, lg, xl };
}

export function resolveDescriptionSpanStyle(span: number | undefined): string | null {
    if (span === undefined || !Number.isFinite(span) || span <= 1) {
        return null;
    }
    const clamped = Math.min(MAX_DESCRIPTIONS_COLUMNS, Math.round(span));
    return `span ${clamped} / span ${clamped}`;
}
