import { DocsCodeLanguage } from './docs-code-block.types';

export const LANGUAGE_LABELS: Readonly<Record<DocsCodeLanguage, string>> = {
    typescript: 'TypeScript',
    html: 'HTML',
    css: 'CSS',
    json: 'JSON',
    bash: 'Bash',
};

export const COPY_RESET_DELAY_MS = 1800;
