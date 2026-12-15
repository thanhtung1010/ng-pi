import { isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    PLATFORM_ID,
    booleanAttribute,
    computed,
    inject,
    input,
    signal,
} from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { ButtonComponent } from '@ng-pi/base/button';
import hljs from 'highlight.js/lib/core';
import bash from 'highlight.js/lib/languages/bash';
import css from 'highlight.js/lib/languages/css';
import json from 'highlight.js/lib/languages/json';
import typescript from 'highlight.js/lib/languages/typescript';
import xml from 'highlight.js/lib/languages/xml';

hljs.registerLanguage('typescript', typescript);
hljs.registerLanguage('xml', xml);
hljs.registerLanguage('html', xml);
hljs.registerLanguage('css', css);
hljs.registerLanguage('json', json);
hljs.registerLanguage('bash', bash);

export type DocsCodeLanguage = 'typescript' | 'html' | 'css' | 'json' | 'bash';

const LANGUAGE_LABELS: Readonly<Record<DocsCodeLanguage, string>> = {
    typescript: 'TypeScript',
    html: 'HTML',
    css: 'CSS',
    json: 'JSON',
    bash: 'Bash',
};

function escapeHtml(raw: string): string {
    return raw
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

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

    readonly code = input<string>('');
    readonly language = input<DocsCodeLanguage>('typescript');
    readonly filename = input<string>('');
    readonly showToolbar = input(false, { transform: booleanAttribute });
    readonly borderless = input(false, { transform: booleanAttribute });

    readonly copied = signal(false);

    readonly languageLabel = computed(() => LANGUAGE_LABELS[this.language()] ?? 'Code');
    readonly copyIconName = computed(() => (this.copied() ? 'check' : 'copy'));
    readonly copyText = computed(() => (this.copied() ? 'Copied!' : 'Copy'));

    readonly highlightedHtml = computed<SafeHtml>(() => {
        const source = this.code().trimEnd();
        const lang = this.language() === 'html' ? 'xml' : this.language();
        const html = hljs.getLanguage(lang)
            ? hljs.highlight(source, { language: lang }).value
            : escapeHtml(source);
        return this.sanitizer.bypassSecurityTrustHtml(html);
    });

    private copyResetTimer: ReturnType<typeof setTimeout> | undefined;

    constructor() {
        this.destroyRef.onDestroy(() => {
            if (this.copyResetTimer !== undefined) {
                clearTimeout(this.copyResetTimer);
            }
        });
    }

    protected onCopy(): void {
        const text = this.code().trimEnd();
        if (!text || !isPlatformBrowser(this.platformId)) return;

        if (typeof navigator !== 'undefined' && navigator.clipboard) {
            void navigator.clipboard.writeText(text).then(() => this.markCopied());
        }
    }

    private markCopied(): void {
        this.copied.set(true);
        if (this.copyResetTimer !== undefined) {
            clearTimeout(this.copyResetTimer);
        }
        this.copyResetTimer = setTimeout(() => {
            this.copied.set(false);
        }, 1800);
    }
}
