import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    PLATFORM_ID,
    booleanAttribute,
    computed,
    inject,
    input,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { IconComponent } from '@ng-pi/base/icon';
import {
    COLOR_CLASSES,
    DEFAULT_WEIGHT_BY_VARIANT,
    VARIANT_CLASSES,
    WEIGHT_CLASSES,
} from './typography.constant';
import {
    PI_TYPOGRAPHY_COLOR,
    PI_TYPOGRAPHY_VARIANT,
    PI_TYPOGRAPHY_WEIGHT,
} from './typography.types';
import { transformCopyable, transformEllipsis } from './typography.util';

@Component({
    selector: 'pi-typography, [pi-typography], [pi-text]',
    imports: [IconComponent],
    templateUrl: './typography.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        '[class]': 'hostClasses()',
    },
})
export class TypographyComponent {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _destroyRef = inject(DestroyRef);
    private readonly _elementRef = inject<ElementRef<HTMLElement>>(ElementRef);
    private _copyTimer: ReturnType<typeof setTimeout> | null = null;
    private _destroyed = false;

    constructor() {
        this._destroyRef.onDestroy(() => {
            this._destroyed = true;
            if (this._copyTimer !== null) {
                clearTimeout(this._copyTimer);
                this._copyTimer = null;
            }
        });
    }
    private readonly _isCustomTag =
        this._elementRef.nativeElement.tagName.toLowerCase() === 'pi-typography';
    private readonly _projectedContent =
        viewChild<ElementRef<HTMLElement>>('projectedContent');

    readonly variant = input<PI_TYPOGRAPHY_VARIANT>('b2');
    readonly color = input<PI_TYPOGRAPHY_COLOR>('primary');
    readonly weight = input<PI_TYPOGRAPHY_WEIGHT | undefined>(undefined);
    readonly underline = input(false, { transform: booleanAttribute });
    readonly delete = input(false, { transform: booleanAttribute });
    readonly code = input(false, { transform: booleanAttribute });
    readonly ellipsis = input<boolean | number, unknown>(false, {
        transform: transformEllipsis,
    });
    readonly copyable = input<boolean | string, unknown>(false, {
        transform: transformCopyable,
    });
    readonly copyLabel = input<string>('Copy text');
    readonly copiedLabel = input<string>('Copied to clipboard');

    readonly copied = output<string>();

    private readonly _justCopied = signal(false);

    protected readonly isCopyable = computed(() => {
        const val = this.copyable();
        return val === true || (typeof val === 'string' && val.length > 0);
    });

    protected readonly copyIconName = computed(() =>
        this._justCopied() ? 'check' : 'copy'
    );

    protected readonly copyButtonLabel = computed(() =>
        this._justCopied() ? this.copiedLabel() : this.copyLabel()
    );

    protected readonly lineClampStyle = computed<number | null>(() => {
        const ell = this.ellipsis();
        return typeof ell === 'number' && ell >= 2 ? ell : null;
    });

    protected readonly hostClasses = computed(() => {
        const variant = this.variant();
        const resolvedWeight = this.weight() ?? DEFAULT_WEIGHT_BY_VARIANT[variant];
        const ell = this.ellipsis();

        const classes = [
            'pi-typography',
            VARIANT_CLASSES[variant],
            WEIGHT_CLASSES[resolvedWeight],
            COLOR_CLASSES[this.color()],
        ];

        if (this.isCopyable()) {
            classes.push('pi-typography--copyable');
        } else if (ell !== false) {
            classes.push('pi-typography--ellipsis-host');
        } else if (this._isCustomTag && !this.code()) {
            classes.push('pi-typography--block');
        }

        return classes.join(' ');
    });

    protected readonly contentClasses = computed(() => {
        const classes: string[] = [];

        if (this.underline() && this.delete()) {
            classes.push('pi-typography-content--underline-delete');
        } else if (this.underline()) {
            classes.push('pi-typography-content--underline');
        } else if (this.delete()) {
            classes.push('pi-typography-content--delete');
        }

        const ell = this.ellipsis();
        if (ell === true || ell === 1) {
            classes.push('pi-typography-content--ellipsis-single');
        } else if (typeof ell === 'number' && ell >= 2) {
            classes.push('pi-typography-content--ellipsis-multi');
        }

        return classes.join(' ');
    });

    protected async onCopy(event: MouseEvent): Promise<void> {
        event.stopPropagation();
        if (!isPlatformBrowser(this._platformId)) return;

        const copyInput = this.copyable();
        const textToCopy =
            typeof copyInput === 'string' && copyInput.length > 0
                ? copyInput
                : (this._projectedContent()?.nativeElement.textContent ?? '').trim();

        if (!textToCopy) return;

        try {
            if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
                return;
            }
            await navigator.clipboard.writeText(textToCopy);
            if (this._destroyed) return;
            this._justCopied.set(true);
            this.copied.emit(textToCopy);
            if (this._copyTimer !== null) {
                clearTimeout(this._copyTimer);
            }
            this._copyTimer = setTimeout(() => {
                this._copyTimer = null;
                this._justCopied.set(false);
            }, 1600);
        } catch {
            // Clipboard access denied; ignore gracefully.
        }
    }
}
