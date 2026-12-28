import type { LanguageFn } from 'highlight.js';
import { DocsCodeLanguage } from './docs-code-block.types';

export const LANGUAGE_LABELS: Readonly<Record<DocsCodeLanguage, string>> = {
    typescript: 'TypeScript',
    html: 'HTML',
    css: 'CSS',
    json: 'JSON',
    bash: 'Bash',
};

export const LANGUAGE_LOADERS: Readonly<Record<string, () => Promise<{ default: LanguageFn }>>> = {
    typescript: () => import('highlight.js/lib/languages/typescript'),
    xml: () => import('highlight.js/lib/languages/xml'),
    css: () => import('highlight.js/lib/languages/css'),
    json: () => import('highlight.js/lib/languages/json'),
    bash: () => import('highlight.js/lib/languages/bash'),
};

export const COPY_RESET_DELAY_MS = 1800;

export const HLJS_TAG_RE =
    /<(\/?)(span)(?:\s+class="(hljs-[a-z0-9_-]+(?:\s+(?:hljs-[a-z0-9_-]+|[a-z0-9_-]+))*)")?>/gi;
