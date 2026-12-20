export const PI_CALC_MIN_DECIMALS = 0;
export const PI_CALC_MAX_DECIMALS = 100_000;
export const PI_CALC_DEFAULT_DECIMALS = 10;
export const PI_CALC_WARNING_THRESHOLD = 1000;

export const PI_CALC_PRESETS: ReadonlyArray<number> = [2, 10, 100, 1000, 3141, 10000];

const GUARD_DIGITS = 16n;

export interface IPiCalcResult {
    readonly value: string;
    readonly durationMs: number;
}

export interface IPiSearchMatch {
    readonly found: boolean;
    readonly query: string;
    /** 1-based position in the fractional digits (after "3."), or -1 when not found. */
    readonly position: number;
    /** 0-based start index in the raw full value string (including "3."), or -1 when not found. */
    readonly rawStart: number;
    /** 0-based exclusive end index in the raw full value string, or -1 when not found. */
    readonly rawEnd: number;
}

export interface IPiDisplaySegments {
    readonly before: string;
    readonly match: string;
    readonly after: string;
}

function nowMs(): number {
    if (typeof performance !== 'undefined' && typeof performance.now === 'function') {
        return performance.now();
    }
    return Date.now();
}

export function sanitizePiDecimals(value: number | null | undefined): number {
    if (value === null || value === undefined || !Number.isFinite(value)) {
        return PI_CALC_MIN_DECIMALS;
    }
    const floored = Math.floor(value);
    if (floored < PI_CALC_MIN_DECIMALS) {
        return PI_CALC_MIN_DECIMALS;
    }
    if (floored > PI_CALC_MAX_DECIMALS) {
        return PI_CALC_MAX_DECIMALS;
    }
    return floored;
}

function atanInv(invX: bigint, unity: bigint): bigint {
    const invX2 = invX * invX;
    let term = unity / invX;
    let sum = term;
    let k = 1n;
    let sign = -1n;

    while (term !== 0n) {
        term = term / invX2;
        k += 2n;
        const delta = term / k;
        if (delta === 0n) {
            break;
        }
        sum += sign * delta;
        sign = -sign;
    }

    return sum;
}

/**
 * Computes Pi using Machin's formula: pi = 16 * atan(1/5) - 4 * atan(1/239)
 * with BigInt arithmetic and 16 guard digits.
 * - decimals = 0 -> "3"
 * - decimals = N >= 1 -> "3." followed by strictly N fractional digits
 */
export function computePiSync(decimals: number): IPiCalcResult {
    const clamped = sanitizePiDecimals(decimals);
    const start = nowMs();

    if (clamped === 0) {
        return {
            value: '3',
            durationMs: Math.max(0, nowMs() - start),
        };
    }

    const precision = BigInt(clamped) + GUARD_DIGITS;
    const unity = 10n ** precision;
    const piScaled = 16n * atanInv(5n, unity) - 4n * atanInv(239n, unity);
    const truncated = piScaled / 10n ** GUARD_DIGITS;
    const digits = truncated.toString().padStart(clamped + 1, '0');
    const value = `${digits.slice(0, 1)}.${digits.slice(1, clamped + 1)}`;

    return {
        value,
        durationMs: Math.max(0, nowMs() - start),
    };
}

/**
 * Formats a raw Pi string prefix ("3" or "3.14159...") into 5-digit fractional blocks.
 */
export function formatPiGrouped(rawPrefix: string): string {
    if (rawPrefix.length <= 2) {
        return rawPrefix;
    }
    const integerPart = rawPrefix.slice(0, 2); // "3."
    const fractional = rawPrefix.slice(2);
    const chunks: string[] = [];
    for (let i = 0; i < fractional.length; i += 5) {
        chunks.push(fractional.slice(i, i + 5));
    }
    return `${integerPart}${chunks.join(' ')}`;
}

/**
 * Maps an index in the raw Pi string ("3.14159...") to its corresponding index
 * in the 5-digit grouped display string.
 */
function mapRawIndexToGrouped(rawIndex: number, isEnd: boolean): number {
    if (rawIndex <= 2) {
        return rawIndex;
    }
    const fracIndex = rawIndex - 2;
    const spacesBefore = isEnd
        ? Math.floor(Math.max(0, fracIndex - 1) / 5)
        : Math.floor(fracIndex / 5);
    return 2 + fracIndex + spacesBefore;
}

/**
 * Searches the fractional digits of Pi for a digit sequence and returns its 1-based decimal position.
 */
export function searchPiFractionalDigits(fullValue: string, rawQuery: string): IPiSearchMatch {
    const query = rawQuery.replace(/\s+/g, '');
    if (!query || fullValue.length <= 2) {
        return {
            found: false,
            query,
            position: -1,
            rawStart: -1,
            rawEnd: -1,
        };
    }

    const fractional = fullValue.slice(2);
    const matchIndex = fractional.indexOf(query);
    if (matchIndex === -1) {
        return {
            found: false,
            query,
            position: -1,
            rawStart: -1,
            rawEnd: -1,
        };
    }

    const rawStart = 2 + matchIndex;
    return {
        found: true,
        query,
        position: matchIndex + 1,
        rawStart,
        rawEnd: rawStart + query.length,
    };
}

/**
 * Splits the revealed Pi string into before/match/after display segments for highlighting.
 */
export function buildPiDisplaySegments(
    fullValue: string,
    revealedLength: number,
    grouped: boolean,
    searchMatch: IPiSearchMatch
): IPiDisplaySegments {
    const clampedLen = Math.max(0, Math.min(fullValue.length, revealedLength));
    const rawRevealed = fullValue.slice(0, clampedLen);
    const formatted = grouped ? formatPiGrouped(rawRevealed) : rawRevealed;

    if (!searchMatch.found || searchMatch.rawStart >= clampedLen) {
        return {
            before: formatted,
            match: '',
            after: '',
        };
    }

    const visibleMatchEnd = Math.min(searchMatch.rawEnd, clampedLen);
    const displayStart = grouped
        ? mapRawIndexToGrouped(searchMatch.rawStart, false)
        : searchMatch.rawStart;
    const displayEnd = grouped
        ? mapRawIndexToGrouped(visibleMatchEnd, true)
        : visibleMatchEnd;

    return {
        before: formatted.slice(0, displayStart),
        match: formatted.slice(displayStart, displayEnd),
        after: formatted.slice(displayEnd),
    };
}

const WORKER_SCRIPT = `
'use strict';
const GUARD_DIGITS = 16n;

function atanInv(invX, unity) {
    const invX2 = invX * invX;
    let term = unity / invX;
    let sum = term;
    let k = 1n;
    let sign = -1n;

    while (term !== 0n) {
        term = term / invX2;
        k += 2n;
        const delta = term / k;
        if (delta === 0n) {
            break;
        }
        sum += sign * delta;
        sign = -sign;
    }

    return sum;
}

self.onmessage = function (event) {
    const decimals = event.data && typeof event.data.decimals === 'number' ? event.data.decimals : 0;
    const start = self.performance ? self.performance.now() : Date.now();

    try {
        if (decimals <= 0) {
            const durationMs = Math.max(0, (self.performance ? self.performance.now() : Date.now()) - start);
            self.postMessage({ value: '3', durationMs });
            return;
        }

        const precision = BigInt(decimals) + GUARD_DIGITS;
        const unity = 10n ** precision;
        const piScaled = 16n * atanInv(5n, unity) - 4n * atanInv(239n, unity);
        const truncated = piScaled / (10n ** GUARD_DIGITS);
        const digits = truncated.toString().padStart(decimals + 1, '0');
        const value = digits.slice(0, 1) + '.' + digits.slice(1, decimals + 1);
        const durationMs = Math.max(0, (self.performance ? self.performance.now() : Date.now()) - start);

        self.postMessage({ value, durationMs });
    } catch (err) {
        self.postMessage({
            error: err instanceof Error ? err.message : 'Pi computation failed',
        });
    }
};
`;

interface IWorkerMessageData {
    readonly value?: string;
    readonly durationMs?: number;
    readonly error?: string;
}

/**
 * SSR-safe inline Blob Web Worker runner for BigInt Pi computation.
 * Terminates any in-flight worker whenever a new computation starts or cancel() is called.
 */
export class PiCalcWorkerClient {
    private _activeWorker: Worker | null = null;
    private _activeBlobUrl: string | null = null;
    private _activeReject: ((reason?: unknown) => void) | null = null;
    private _runId = 0;

    compute(decimals: number): Promise<IPiCalcResult | null> {
        const clamped = sanitizePiDecimals(decimals);
        this.cancel();

        const currentRunId = ++this._runId;

        if (!this._canUseWorker()) {
            return Promise.resolve(computePiSync(clamped));
        }

        return new Promise<IPiCalcResult | null>((resolve) => {
            let blobUrl: string | null = null;
            let worker: Worker | null = null;

            try {
                const blob = new Blob([WORKER_SCRIPT], { type: 'application/javascript' });
                blobUrl = URL.createObjectURL(blob);
                worker = new Worker(blobUrl);
            } catch {
                if (blobUrl) {
                    URL.revokeObjectURL(blobUrl);
                }
                resolve(computePiSync(clamped));
                return;
            }

            this._activeWorker = worker;
            this._activeBlobUrl = blobUrl;
            this._activeReject = () => resolve(null);

            const cleanup = (): void => {
                if (this._activeWorker === worker) {
                    this._activeWorker = null;
                }
                if (this._activeBlobUrl === blobUrl) {
                    this._activeBlobUrl = null;
                }
                if (this._activeReject) {
                    this._activeReject = null;
                }
                worker?.terminate();
                if (blobUrl) {
                    URL.revokeObjectURL(blobUrl);
                }
            };

            worker.onmessage = (event: MessageEvent<IWorkerMessageData>) => {
                cleanup();
                if (currentRunId !== this._runId) {
                    resolve(null);
                    return;
                }
                const data = event.data;
                if (data?.error || typeof data?.value !== 'string') {
                    resolve(computePiSync(clamped));
                    return;
                }
                resolve({
                    value: data.value,
                    durationMs: typeof data.durationMs === 'number' ? data.durationMs : 0,
                });
            };

            worker.onerror = () => {
                cleanup();
                if (currentRunId !== this._runId) {
                    resolve(null);
                    return;
                }
                resolve(computePiSync(clamped));
            };

            worker.postMessage({ decimals: clamped });
        });
    }

    cancel(): void {
        this._runId++;
        if (this._activeWorker) {
            this._activeWorker.terminate();
            this._activeWorker = null;
        }
        if (this._activeBlobUrl) {
            URL.revokeObjectURL(this._activeBlobUrl);
            this._activeBlobUrl = null;
        }
        if (this._activeReject) {
            const settle = this._activeReject;
            this._activeReject = null;
            settle(null);
        }
    }

    dispose(): void {
        this.cancel();
    }

    private _canUseWorker(): boolean {
        return (
            typeof Worker !== 'undefined' &&
            typeof Blob !== 'undefined' &&
            typeof URL !== 'undefined' &&
            typeof URL.createObjectURL === 'function'
        );
    }
}
