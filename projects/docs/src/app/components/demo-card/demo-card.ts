import { isPlatformBrowser } from '@angular/common';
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
    signal,
} from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { PiCard } from '@ng-pi/data-display/card';
import { TagComponent } from '@ng-pi/data-display/tag';
import { TranslatePipe } from '@ngx-translate/core';
import { PiDocsCodeBlock } from '../../shared/code-block/docs-code-block';

@Component({
    selector: 'docs-demo-card',
    imports: [ButtonComponent, PiCard, TagComponent, TranslatePipe, PiDocsCodeBlock],
    templateUrl: './demo-card.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
        '[attr.title]': 'null',
    },
})
export class DemoCardComponent {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _destroyRef = inject(DestroyRef);
    private _copyTimer: ReturnType<typeof setTimeout> | null = null;
    private _destroyed = false;

    readonly title = input.required<string>();
    readonly description = input<string>('');
    readonly code = input<string>('');
    readonly defaultExpanded = input(false, { transform: booleanAttribute });

    protected readonly showCode = signal(false);
    protected readonly copied = signal(false);

    constructor() {
        this._destroyRef.onDestroy(() => {
            this._destroyed = true;
            if (this._copyTimer !== null) {
                clearTimeout(this._copyTimer);
                this._copyTimer = null;
            }
        });

        effect(() => {
            if (this.defaultExpanded()) {
                this.showCode.set(true);
            }
        });
    }

    protected readonly displayCode = computed(() => this.code().trim());
    protected readonly hasCode = computed(() => this.displayCode().length > 0);

    protected readonly toggleCodeLabel = computed(() =>
        this.showCode() ? 'DEMO_CARD.HIDE_CODE' : 'DEMO_CARD.SHOW_CODE'
    );

    protected readonly copyIconName = computed(() => (this.copied() ? 'check' : 'copy'));
    protected readonly copyLabel = computed(() =>
        this.copied() ? 'DEMO_CARD.COPIED' : 'DEMO_CARD.COPY'
    );

    protected onToggleCode(): void {
        this.showCode.update((open) => !open);
    }

    protected async onCopyCode(): Promise<void> {
        if (!isPlatformBrowser(this._platformId)) return;

        const text = this.displayCode();
        if (!text || !navigator.clipboard) return;

        try {
            await navigator.clipboard.writeText(text);
            if (this._destroyed) return;
            this.copied.set(true);
            if (this._copyTimer !== null) {
                clearTimeout(this._copyTimer);
            }
            this._copyTimer = setTimeout(() => {
                this._copyTimer = null;
                this.copied.set(false);
            }, 1800);
        } catch {
            // Clipboard permission declined; ignore silently.
        }
    }
}
