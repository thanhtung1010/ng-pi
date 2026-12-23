import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    PLATFORM_ID,
    afterNextRender,
    computed,
    effect,
    inject,
    input,
    signal,
    untracked,
    viewChild,
} from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
import { PiStatistic } from '@ng-pi/data-display/statistic';
import { InputComponent } from '@ng-pi/data-entry/input';
import { PiInputNumber } from '@ng-pi/data-entry/input-number';
import { PiSwitch } from '@ng-pi/data-entry/switch';
import { AlertComponent } from '@ng-pi/feedback/alert';
import {
    PI_CALC_AUTO_SCROLL_THRESHOLD_PX,
    PI_CALC_COPY_FEEDBACK_MS,
    PI_CALC_DEBOUNCE_MS,
    PI_CALC_DEFAULT_DECIMALS,
    PI_CALC_MAX_DECIMALS,
    PI_CALC_MIN_DECIMALS,
    PI_CALC_PRESETS,
    PI_CALC_WARNING_THRESHOLD,
} from './calculator.constant';
import { IPiCalculatorPresetItem } from './calculator.types';
import {
    PiCalcWorkerClient,
    buildPiDisplaySegments,
    computePiSync,
    sanitizePiDecimals,
    searchPiFractionalDigits,
} from './calculator.util';

@Component({
    selector: 'pi-calculator',
    imports: [
        PiInputNumber,
        InputComponent,
        PiSwitch,
        ButtonComponent,
        IconComponent,
        PiStatistic,
        AlertComponent,
    ],
    templateUrl: './calculator.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'pi-calculator-host',
    },
})
export class PiCalculator {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _isBrowser = isPlatformBrowser(this._platformId);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _workerClient = new PiCalcWorkerClient();

    readonly initialDecimals = input<number>(PI_CALC_DEFAULT_DECIMALS);
    readonly presets = input<ReadonlyArray<number>>(PI_CALC_PRESETS);

    private readonly _initialResult = computePiSync(PI_CALC_DEFAULT_DECIMALS);

    protected readonly minDecimals = PI_CALC_MIN_DECIMALS;
    protected readonly maxDecimals = PI_CALC_MAX_DECIMALS;

    protected readonly decimals = signal<number | null>(PI_CALC_DEFAULT_DECIMALS);
    protected readonly computedDecimals = signal<number>(PI_CALC_DEFAULT_DECIMALS);
    protected readonly fullValue = signal<string>(this._initialResult.value);
    protected readonly durationMs = signal<number>(this._initialResult.durationMs);
    protected readonly revealedLength = signal<number>(this._initialResult.value.length);

    protected readonly isComputing = signal<boolean>(false);
    protected readonly isStreaming = signal<boolean>(false);
    protected readonly isPaused = signal<boolean>(false);
    protected readonly groupDigits = signal<boolean>(false);
    protected readonly searchQuery = signal<string>('');
    protected readonly copied = signal<boolean>(false);

    protected readonly outputContainer = viewChild<ElementRef<HTMLElement>>('outputContainer');

    private _hasInitializedEffect = false;
    private _rafId: number | null = null;
    private _lastFrameTime = 0;
    private _revealedFloat = 0;
    private _charsPerMs = 0;
    private _autoScroll = true;
    private _copyTimer: ReturnType<typeof setTimeout> | null = null;
    private _destroyed = false;

    protected readonly sanitizedDecimals = computed(() => sanitizePiDecimals(this.decimals()));

    protected readonly showHeavyWarning = computed(
        () => this.sanitizedDecimals() > PI_CALC_WARNING_THRESHOLD
    );

    protected readonly presetItems = computed<ReadonlyArray<IPiCalculatorPresetItem>>(() => {
        const current = this.sanitizedDecimals();
        return this.presets().map((value) => ({
            value,
            label: value.toLocaleString('en-US'),
            active: current === value,
        }));
    });

    protected readonly revealedDecimalCount = computed(() => {
        const len = this.revealedLength();
        if (this.computedDecimals() === 0) {
            return 0;
        }
        return Math.max(0, len - 2);
    });

    protected readonly totalDecimalsSuffix = computed(
        () => ` / ${this.computedDecimals().toLocaleString('en-US')}`
    );

    protected readonly searchMatch = computed(() =>
        searchPiFractionalDigits(this.fullValue(), this.searchQuery())
    );

    protected readonly hasSearchQuery = computed(
        () => this.searchQuery().replace(/\s+/g, '').length > 0
    );

    protected readonly searchHasNonDigits = computed(() =>
        /[^0-9\s]/.test(this.searchQuery())
    );

    protected readonly searchStatusText = computed(() => {
        if (!this.hasSearchQuery()) {
            return '';
        }
        if (this.searchHasNonDigits()) {
            return 'Enter digits 0–9 to search fractional places of π.';
        }
        const match = this.searchMatch();
        if (match.found) {
            return `Found "${match.query}" at decimal position #${match.position.toLocaleString('en-US')}`;
        }
        return `Sequence "${match.query}" not found in the first ${this.computedDecimals().toLocaleString('en-US')} decimals.`;
    });

    protected readonly displaySegments = computed(() =>
        buildPiDisplaySegments(
            this.fullValue(),
            this.revealedLength(),
            this.groupDigits(),
            this.searchMatch()
        )
    );

    protected readonly showCaret = computed(
        () => !this.isComputing() && this.isStreaming()
    );

    protected readonly pauseResumeLabel = computed(() =>
        this.isPaused() ? 'Resume' : 'Pause'
    );

    protected readonly pauseResumeIcon = computed(() =>
        this.isPaused() ? 'play' : 'pause'
    );

    protected readonly copyLabel = computed(() =>
        this.copied() ? 'Copied' : 'Copy'
    );

    protected readonly copyIcon = computed(() =>
        this.copied() ? 'check' : 'copy'
    );

    protected readonly outputStatusText = computed(() => {
        if (this.isComputing()) {
            return `Computing ${this.sanitizedDecimals().toLocaleString('en-US')} decimals in Web Worker...`;
        }
        if (this.isStreaming()) {
            return this.isPaused() ? 'Animation paused' : 'Streaming digits...';
        }
        return 'Complete';
    });

    constructor() {
        this._destroyRef.onDestroy(() => {
            this._destroyed = true;
            this._cancelRaf();
            this._workerClient.dispose();
            if (this._copyTimer !== null) {
                clearTimeout(this._copyTimer);
                this._copyTimer = null;
            }
        });

        effect(() => {
            const initial = sanitizePiDecimals(this.initialDecimals());
            if (initial !== PI_CALC_DEFAULT_DECIMALS && !this._hasInitializedEffect) {
                untracked(() => {
                    const res = computePiSync(initial);
                    this.decimals.set(initial);
                    this.computedDecimals.set(initial);
                    this.fullValue.set(res.value);
                    this.durationMs.set(res.durationMs);
                    this.revealedLength.set(res.value.length);
                });
            }
        });

        afterNextRender(() => {
            this._startTypewriter(this.fullValue());
        });

        effect((onCleanup) => {
            const target = this.sanitizedDecimals();

            if (!this._hasInitializedEffect) {
                this._hasInitializedEffect = true;
                return;
            }

            if (!this._isBrowser) {
                return;
            }

            const timer = setTimeout(() => {
                void this._runComputation(target);
            }, PI_CALC_DEBOUNCE_MS);

            onCleanup(() => {
                clearTimeout(timer);
            });
        });
    }

    protected onSelectPreset(value: number): void {
        this.decimals.set(value);
    }

    protected onTogglePause(): void {
        if (!this.isStreaming()) {
            return;
        }
        if (this.isPaused()) {
            this.isPaused.set(false);
            this._lastFrameTime = performance.now();
            this._scheduleNextFrame();
        } else {
            this.isPaused.set(true);
            this._cancelRaf();
        }
    }

    protected onSkipAnimation(): void {
        this._cancelRaf();
        this.isPaused.set(false);
        this.isStreaming.set(false);
        const total = this.fullValue().length;
        this._revealedFloat = total;
        this.revealedLength.set(total);
    }

    protected onCopy(): void {
        if (!this._isBrowser) {
            return;
        }
        const value = this.fullValue();
        try {
            if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
                void navigator.clipboard
                    .writeText(value)
                    .then(() => {
                        if (!this._destroyed) {
                            this._markCopied();
                        }
                    })
                    .catch(() => {
                        // Clipboard access denied or unavailable in restricted contexts.
                    });
            }
        } catch {
            // Clipboard API unavailable in restricted contexts.
        }
    }

    protected onOutputScroll(): void {
        const el = this.outputContainer()?.nativeElement;
        if (!el) {
            return;
        }
        const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
        this._autoScroll = distanceFromBottom <= PI_CALC_AUTO_SCROLL_THRESHOLD_PX;
    }

    private async _runComputation(targetDecimals: number): Promise<void> {
        this._cancelRaf();
        this.isPaused.set(false);
        this.isStreaming.set(false);
        this.isComputing.set(true);

        const result = await this._workerClient.compute(targetDecimals);
        if (!result) {
            return;
        }

        this.isComputing.set(false);
        this.computedDecimals.set(targetDecimals);
        this.fullValue.set(result.value);
        this.durationMs.set(result.durationMs);
        this._startTypewriter(result.value);
    }

    private _startTypewriter(value: string): void {
        this._cancelRaf();
        this._autoScroll = true;

        const total = value.length;
        const prefersReducedMotion =
            this._isBrowser &&
            typeof window.matchMedia === 'function' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;

        if (!this._isBrowser || total === 0 || prefersReducedMotion) {
            this._revealedFloat = total;
            this.revealedLength.set(total);
            this.isStreaming.set(false);
            this.isPaused.set(false);
            return;
        }

        const targetDurationMs =
            total <= 200
                ? 800
                : Math.min(12_000, 800 + Math.log10(total / 200) * 3200);

        this._charsPerMs = total / targetDurationMs;
        this._revealedFloat = 0;
        this.revealedLength.set(0);
        this.isPaused.set(false);
        this.isStreaming.set(true);
        this._lastFrameTime = performance.now();
        this._scheduleNextFrame();
    }

    private _scheduleNextFrame(): void {
        if (!this._isBrowser) {
            return;
        }
        this._rafId = window.requestAnimationFrame((now) => {
            this._rafId = null;
            if (untracked(() => this.isPaused())) {
                return;
            }

            const total = untracked(() => this.fullValue()).length;
            const dt = Math.min(64, Math.max(0, now - this._lastFrameTime));
            this._lastFrameTime = now;

            this._revealedFloat = Math.min(total, this._revealedFloat + dt * this._charsPerMs);
            const nextLength = Math.floor(this._revealedFloat);

            if (nextLength !== untracked(() => this.revealedLength())) {
                this.revealedLength.set(nextLength);
                this._scrollOutputToBottom();
            }

            if (nextLength >= total) {
                this.revealedLength.set(total);
                this.isStreaming.set(false);
                this.isPaused.set(false);
                this._scrollOutputToBottom();
                return;
            }

            this._scheduleNextFrame();
        });
    }

    private _scrollOutputToBottom(): void {
        if (!this._autoScroll) {
            return;
        }
        const el = this.outputContainer()?.nativeElement;
        if (el) {
            el.scrollTop = el.scrollHeight;
        }
    }

    private _cancelRaf(): void {
        if (this._rafId !== null && this._isBrowser) {
            window.cancelAnimationFrame(this._rafId);
            this._rafId = null;
        }
    }

    private _markCopied(): void {
        this.copied.set(true);
        if (this._copyTimer !== null) {
            clearTimeout(this._copyTimer);
        }
        this._copyTimer = setTimeout(() => {
            this.copied.set(false);
            this._copyTimer = null;
        }, PI_CALC_COPY_FEEDBACK_MS);
    }
}

export { PiCalculator as PiCalculatorComponent };
