import type { HLJSApi } from 'highlight.js';
import { HLJS_TAG_RE, LANGUAGE_LOADERS } from './docs-code-block.constant';
import { DocsCodeLanguage } from './docs-code-block.types';

let hljsPromise: Promise<HLJSApi> | null = null;
const loadedLanguages = new Map<string, Promise<void>>();

export function escapeHtml(raw: string): string {
    return raw
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

/**
 * Allowlist sanitizer for highlight.js output and TransferState hydration payloads.
 * Only permits `<span class="hljs-...">` and `</span>`; any other HTML tag is escaped.
 */
export function sanitizeHighlightedHtml(rawHtml: string): string {
    if (!rawHtml) return '';
    let result = '';
    let lastIndex = 0;
    HLJS_TAG_RE.lastIndex = 0;

    for (const match of rawHtml.matchAll(HLJS_TAG_RE)) {
        const index = match.index ?? 0;
        if (index > lastIndex) {
            result += rawHtml.slice(lastIndex, index).replace(/</g, '&lt;').replace(/>/g, '&gt;');
        }
        const closingSlash = match[1];
        const cls = match[3];
        if (closingSlash) {
            result += '</span>';
        } else if (cls) {
            result += `<span class="${cls}">`;
        } else {
            result += '<span>';
        }
        lastIndex = index + match[0].length;
    }

    if (lastIndex < rawHtml.length) {
        result += rawHtml.slice(lastIndex).replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    return result;
}

export function createCodeStateKeyName(language: DocsCodeLanguage, source: string): string {
    const input = `${language}:${source}`;
    let hash = 0x811c9dc5;
    for (let i = 0; i < input.length; i++) {
        hash ^= input.charCodeAt(i);
        hash = Math.imul(hash, 0x01000193);
    }
    return `pi-code-${(hash >>> 0).toString(36)}-${input.length}`;
}

async function getHljs(): Promise<HLJSApi> {
    if (!hljsPromise) {
        hljsPromise = import('highlight.js/lib/core').then((mod) => mod.default);
    }
    return hljsPromise;
}

async function ensureLanguage(hljs: HLJSApi, lang: string): Promise<boolean> {
    if (hljs.getLanguage(lang)) return true;
    const loader = Object.hasOwn(LANGUAGE_LOADERS, lang) ? LANGUAGE_LOADERS[lang] : undefined;
    if (!loader) return false;

    let pending = loadedLanguages.get(lang);
    if (!pending) {
        pending = loader().then((mod) => {
            hljs.registerLanguage(lang, mod.default);
        });
        loadedLanguages.set(lang, pending);
    }
    await pending;
    return true;
}

export async function highlightCodeWithHljs(
    source: string,
    language: DocsCodeLanguage
): Promise<string> {
    const hljsLang = language === 'html' ? 'xml' : language;
    try {
        const hljs = await getHljs();
        const registered = await ensureLanguage(hljs, hljsLang);
        if (registered) {
            return hljs.highlight(source, { language: hljsLang }).value;
        }
    } catch {
        // Fall back to escaped plain text if dynamic import fails.
    }
    return escapeHtml(source);
}
