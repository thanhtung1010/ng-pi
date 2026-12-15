import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    PLATFORM_ID,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    signal,
} from '@angular/core';
import { ButtonComponent } from '@ng-pi/base/button';
import { IconComponent } from '@ng-pi/base/icon';
import { TranslatePipe } from '@ngx-translate/core';
import { PiDocsCodeBlock } from '../../shared/code-block/docs-code-block';

@Component({
    selector: 'docs-demo-card',
    imports: [ButtonComponent, IconComponent, TranslatePipe, PiDocsCodeBlock],
    templateUrl: './demo-card.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block',
    },
})
export class DemoCardComponent {
    private readonly _platformId = inject(PLATFORM_ID);

    readonly title = input.required<string>();
    readonly description = input<string>('');
    readonly code = input<string>('');
    readonly defaultExpanded = input(false, { transform: booleanAttribute });

    protected readonly showCode = signal(false);
    protected readonly copied = signal(false);

    constructor() {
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
            this.copied.set(true);
            setTimeout(() => this.copied.set(false), 1800);
        } catch {
            // Clipboard permission declined; ignore silently.
        }
    }
}
