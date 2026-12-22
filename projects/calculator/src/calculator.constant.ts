export const PI_CALC_MIN_DECIMALS = 0;
export const PI_CALC_MAX_DECIMALS = 100_000;
export const PI_CALC_DEFAULT_DECIMALS = 10;
export const PI_CALC_WARNING_THRESHOLD = 1000;

export const PI_CALC_PRESETS: ReadonlyArray<number> = [2, 10, 100, 1000, 3141, 10000];

export const PI_CALC_DEBOUNCE_MS = 300;
export const PI_CALC_COPY_FEEDBACK_MS = 2000;
export const PI_CALC_AUTO_SCROLL_THRESHOLD_PX = 24;
export const PI_CALC_GUARD_DIGITS = 16n;

export const PI_CALC_WORKER_SCRIPT = `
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
