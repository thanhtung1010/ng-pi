import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    PLATFORM_ID,
    PendingTasks,
    TransferState,
    booleanAttribute,
    computed,
    effect,
    inject,
    input,
    makeStateKey,
    signal,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ButtonComponent } from '@ng-pi/base/button';
import { COPY_RESET_DELAY_MS, LANGUAGE_LABELS } from './docs-code-block.constant';
import { DocsCodeLanguage } from './docs-code-block.types';
import {
    createCodeStateKeyName,
    escapeHtml,
    highlightCodeWithHljs,
    sanitizeHighlightedHtml,
} from './docs-code-block.util';

export type { DocsCodeLanguage } from './docs-code-block.types';

@Component({
    selector: 'pi-docs-code-block',
    imports: [ButtonComponent],
    templateUrl: './docs-code-block.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block min-w-0',
    },
})
export class PiDocsCodeBlock {
    private readonly sanitizer = inject(DomSanitizer);
    private readonly platformId = inject(PLATFORM_ID);
    private readonly destroyRef = inject(DestroyRef);
    private readonly transferState = inject(TransferState);
    private readonly pendingTasks = inject(PendingTasks);
    private readonly isBrowser = isPlatformBrowser(this.platformId);

    readonly code = input<string>('');
    readonly language = input<DocsCodeLanguage>('typescript');
    readonly filename = input<string>('');
    readonly showToolbar = input(false, { transform: booleanAttribute });
    readonly borderless = input(false, { transform: booleanAttribute });

    readonly copied = signal(false);
    private readonly asyncHighlighted = signal<{ readonly key: string; readonly html: string } | null>(
        null
    );

    readonly languageLabel = computed(() => {
        const lang = this.language();
        return Object.hasOwn(LANGUAGE_LABELS, lang) ? LANGUAGE_LABELS[lang] : 'Code';
    });
    readonly copyIconName = computed(() => (this.copied() ? 'check' : 'copy'));
    readonly copyText = computed(() => (this.copied() ? 'Copied!' : 'Copy'));

    readonly highlightedHtml = computed<SafeHtml>(() => {
        const source = this.code().trimEnd();
        const lang = this.language();
        const stateKeyName = createCodeStateKeyName(lang, source);
        const stateKey = makeStateKey<string>(stateKeyName);

        if (this.transferState.hasKey(stateKey)) {
            return this.sanitizer.bypassSecurityTrustHtml(
                sanitizeHighlightedHtml(this.transferState.get(stateKey, ''))
            );
        }

        const cached = this.asyncHighlighted();
        if (cached && cached.key === stateKeyName) {
            return this.sanitizer.bypassSecurityTrustHtml(sanitizeHighlightedHtml(cached.html));
        }

        return this.sanitizer.bypassSecurityTrustHtml(escapeHtml(source));
    });

    private copyResetTimer: ReturnType<typeof setTimeout> | undefined;
    private destroyed = false;

    constructor() {
        this.destroyRef.onDestroy(() => {
            this.destroyed = true;
            if (this.copyResetTimer !== undefined) {
                clearTimeout(this.copyResetTimer);
            }
        });

        effect(() => {
            const source = this.code().trimEnd();
            const lang = this.language();
            const stateKeyName = createCodeStateKeyName(lang, source);
            const stateKey = makeStateKey<string>(stateKeyName);

            if (this.transferState.hasKey(stateKey)) {
                return;
            }

            if (!this.isBrowser) {
                void this.pendingTasks.run(async () => {
                    const html = await highlightCodeWithHljs(source, lang);
                    if (!this.destroyed) {
                        this.transferState.set(stateKey, html);
                        this.asyncHighlighted.set({ key: stateKeyName, html });
                    }
                });
                return;
            }

            void highlightCodeWithHljs(source, lang).then((html) => {
                if (!this.destroyed) {
                    this.asyncHighlighted.set({ key: stateKeyName, html });
                }
            });
        });
    }

    protected onCopy(): void {
        const text = this.code().trimEnd();
        if (!text || !this.isBrowser) return;

        try {
            if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
                void navigator.clipboard
                    .writeText(text)
                    .then(() => {
                        if (!this.destroyed) {
                            this.markCopied();
                        }
                    })
                    .catch(() => {
                        // Clipboard permission declined; ignore silently.
                    });
            }
        } catch {
            // Clipboard API unavailable in restricted contexts.
        }
    }

    private markCopied(): void {
        this.copied.set(true);
        if (this.copyResetTimer !== undefined) {
            clearTimeout(this.copyResetTimer);
        }
        this.copyResetTimer = setTimeout(() => {
            this.copied.set(false);
        }, COPY_RESET_DELAY_MS);
    }
}
