import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    PLATFORM_ID,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    numberAttribute,
    signal,
    untracked,
} from '@angular/core';

export type PI_STATISTIC_TREND = 'up' | 'down' | 'neutral';

@Component({
    selector: 'pi-statistic',
    templateUrl: './statistic.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-statistic-host',
    },
})
export class PiStatistic {
    private readonly _document = inject(DOCUMENT);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

    readonly title = input<string>('');
    readonly value = input<string | number | Date | null>(null);
    readonly prefix = input<string>('');
    readonly suffix = input<string>('');
    readonly precision = input<number | undefined, unknown>(undefined, {
        transform: (v: unknown) =>
            v === undefined || v === null || v === '' ? undefined : numberAttribute(v),
    });
    readonly groupSeparator = input<string>(',');
    readonly loading = input(false, { transform: booleanAttribute });
    readonly animate = input(false, { transform: booleanAttribute });
    readonly duration = input<number, unknown>(800, { transform: numberAttribute });
    readonly trend = input<PI_STATISTIC_TREND | undefined>(undefined);
    readonly trendValue = input<string | undefined>(undefined);
    readonly countdown = input(false, { transform: booleanAttribute });

    private readonly _animatedNumber = signal<number | null>(null);
    private readonly _now = signal<number>(Date.now());
    private _lastAnimatedValue: number | null = null;
    private _rafId: number | null = null;
    private _timerId: ReturnType<typeof setInterval> | null = null;

    constructor() {
        this._destroyRef.onDestroy(() => {
            this._cancelRaf();
            this._clearTimer();
        });

        effect((onCleanup) => {
            const val = this.value();
            const shouldAnimate =
                this._isBrowser &&
                this.animate() &&
                !this.countdown() &&
                !this.loading() &&
                typeof val === 'number' &&
                Number.isFinite(val);

            if (!shouldAnimate) {
                this._animatedNumber.set(null);
                this._lastAnimatedValue = null;
                return;
            }

            const win = this._document.defaultView;
            const prefersReduced =
                win?.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
            if (!win || prefersReduced) {
                this._animatedNumber.set(val);
                this._lastAnimatedValue = val;
                return;
            }

            const from = untracked(() => this._lastAnimatedValue) ?? 0;
            const to = val;
            const totalDuration = Math.max(1, this.duration());
            const startTime = win.performance.now();

            this._cancelRaf();
            const step = (now: number): void => {
                const elapsed = now - startTime;
                const progress = Math.min(1, elapsed / totalDuration);
                const eased = 1 - Math.pow(1 - progress, 3);
                const current = from + (to - from) * eased;
                this._animatedNumber.set(current);
                this._lastAnimatedValue = current;

                if (progress < 1) {
                    this._rafId = win.requestAnimationFrame(step);
                } else {
                    this._rafId = null;
                    this._animatedNumber.set(to);
                    this._lastAnimatedValue = to;
                }
            };

            this._rafId = win.requestAnimationFrame(step);
            onCleanup(() => this._cancelRaf());
        });

        effect((onCleanup) => {
            if (!this._isBrowser || !this.countdown() || this.loading()) {
                this._clearTimer();
                return;
            }

            this._now.set(Date.now());
            this._clearTimer();
            this._timerId = setInterval(() => {
                this._now.set(Date.now());
            }, 1000);

            onCleanup(() => this._clearTimer());
        });
    }

    protected readonly hasTrend = computed(() => Boolean(this.trend() || this.trendValue()));

    protected readonly trendClasses = computed(() => {
        const classes = ['pi-statistic-trend'];
        const t = this.trend();
        if (t) classes.push(`pi-statistic-trend--${t}`);
        return classes.join(' ');
    });

    protected readonly trendSymbol = computed(() => {
        switch (this.trend()) {
            case 'up':
                return '↑';
            case 'down':
                return '↓';
            case 'neutral':
                return '→';
            default:
                return '';
        }
    });

    protected readonly formattedValue = computed(() => {
        const val = this.value();
        if (val === null || val === undefined || val === '') return '—';

        if (this.countdown()) {
            return this._formatCountdown(val, this._now());
        }

        const numericVal =
            this.animate() && typeof val === 'number' && this._animatedNumber() !== null
                ? this._animatedNumber()!
                : val;

        if (typeof numericVal === 'number' && Number.isFinite(numericVal)) {
            const prec = this.precision();
            const resolvedPrecision =
                prec !== undefined
                    ? Math.max(0, Math.floor(prec))
                    : typeof val === 'number' && Number.isFinite(val)
                      ? this._inferPrecision(val)
                      : 0;
            const fixedRaw = numericVal.toFixed(resolvedPrecision);
            const fixed = Number(fixedRaw) === 0 ? (0).toFixed(resolvedPrecision) : fixedRaw;
            const [intPart, decPart] = fixed.split('.');
            const sep = this.groupSeparator();
            const grouped = sep ? intPart.replace(/\B(?=(\d{3})+(?!\d))/g, sep) : intPart;
            return decPart !== undefined ? `${grouped}.${decPart}` : grouped;
        }
        return String(val);
    });

    private _inferPrecision(val: number): number {
        if (!Number.isFinite(val) || Number.isInteger(val)) return 0;
        const str = String(val);
        const expIdx = str.indexOf('e-');
        if (expIdx !== -1) {
            return Math.min(20, Number.parseInt(str.slice(expIdx + 2), 10) || 0);
        }
        const dotIdx = str.indexOf('.');
        return dotIdx === -1 ? 0 : Math.min(20, str.length - dotIdx - 1);
    }

    private _formatCountdown(target: string | number | Date, now: number): string {
        const targetMs =
            target instanceof Date
                ? target.getTime()
                : typeof target === 'number'
                  ? target
                  : Date.parse(target);
        if (!Number.isFinite(targetMs)) return '00:00:00';

        const remainingSeconds = Math.max(0, Math.floor((targetMs - now) / 1000));
        const hours = Math.floor(remainingSeconds / 3600);
        const minutes = Math.floor((remainingSeconds % 3600) / 60);
        const seconds = remainingSeconds % 60;

        return [hours, minutes, seconds].map((n) => String(n).padStart(2, '0')).join(':');
    }

    private _cancelRaf(): void {
        if (this._rafId !== null) {
            this._document.defaultView?.cancelAnimationFrame(this._rafId);
            this._rafId = null;
        }
    }

    private _clearTimer(): void {
        if (this._timerId !== null) {
            clearInterval(this._timerId);
            this._timerId = null;
        }
    }
}
