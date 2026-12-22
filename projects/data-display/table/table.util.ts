import { numberAttribute } from '@angular/core';
import {
    CSV_DEFAULT_FILENAME,
    DEFAULT_FIXED_COL_WIDTH_PX,
    DEFAULT_MIN_COL_WIDTH_PX,
    UNSAFE_OBJECT_KEYS,
} from './table.constant';
import { IPiTableColumn } from './table.types';

export function parsePixelWidth(width: string | undefined): number {
    if (!width) return DEFAULT_FIXED_COL_WIDTH_PX;
    const parsed = Number.parseFloat(width);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : DEFAULT_FIXED_COL_WIDTH_PX;
}

export function parseOptionalNumber(value: unknown): number | undefined {
    if (value === undefined || value === null || value === '') return undefined;
    const parsed = numberAttribute(value);
    return Number.isFinite(parsed) ? parsed : undefined;
}

export function normalizeScrollHeight(value: number | string | null): string | null {
    if (value === null || value === undefined || value === '') return null;
    if (typeof value === 'number') {
        return Number.isFinite(value) && value > 0 ? `${value}px` : null;
    }
    const trimmed = value.trim();
    if (!trimmed) return null;
    return /^\d+(\.\d+)?$/.test(trimmed) ? `${trimmed}px` : trimmed;
}

export function parseViewportPixelHeight(value: number | string | null): number | null {
    if (value === null || value === undefined || value === '') return null;
    if (typeof value === 'number') {
        return Number.isFinite(value) && value > 0 ? value : null;
    }
    const trimmed = value.trim();
    const match = /^(\d+(?:\.\d+)?)(px)?$/i.exec(trimmed);
    if (!match) return null;
    const parsed = Number.parseFloat(match[1]);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

export function clampColumnWidth(width: number, col: IPiTableColumn): number {
    const min =
        col.minWidth !== undefined && Number.isFinite(col.minWidth) && col.minWidth > 0
            ? col.minWidth
            : DEFAULT_MIN_COL_WIDTH_PX;
    const max =
        col.maxWidth !== undefined && Number.isFinite(col.maxWidth) && col.maxWidth >= min
            ? col.maxWidth
            : Number.POSITIVE_INFINITY;
    return Math.round(Math.min(max, Math.max(min, width)));
}

export function readSafeProperty(obj: Record<string, unknown>, key: string): unknown {
    if (UNSAFE_OBJECT_KEYS.has(key) || !Object.prototype.hasOwnProperty.call(obj, key)) {
        return undefined;
    }
    return obj[key];
}

export function neutralizeCsvFormula(str: string): string {
    // Match optional leading horizontal whitespace followed by spreadsheet formula triggers
    // (=, +, -, @) or leading tab / carriage return.
    if (/^[\s\u00a0]*[=+\-@\t\r]/.test(str)) {
        return `'${str}`;
    }
    return str;
}

export function sanitizeDownloadFilename(filename: string): string {
    const cleaned = filename
        .replace(/[\u0000-\u001f\u007f\\/]+/g, '_')
        .trim();
    return cleaned || CSV_DEFAULT_FILENAME;
}

export function escapeCsvCell(value: unknown, sanitizeFormulas = true): string {
    const raw = value === null || value === undefined ? '' : String(value);
    const str = sanitizeFormulas ? neutralizeCsvFormula(raw) : raw;
    if (/[",\r\n]/.test(str)) {
        return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
}
