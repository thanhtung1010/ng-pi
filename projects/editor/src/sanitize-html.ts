export const PI_EDITOR_ALLOWED_TAGS: ReadonlySet<string> = new Set([
    'p',
    'br',
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'ul',
    'ol',
    'li',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'blockquote',
    'code',
    'pre',
    'hr',
    'img',
    'a',
    'span',
    'div',
]);

export const PI_EDITOR_STRIPPED_SUBTREE_TAGS: ReadonlySet<string> = new Set([
    'script',
    'style',
    'iframe',
    'object',
    'embed',
    'svg',
    'math',
    'form',
    'input',
    'textarea',
    'button',
    'select',
    'link',
    'meta',
    'base',
    'template',
    'noscript',
]);

export const PI_EDITOR_ALLOWED_CLASSES: ReadonlySet<string> = new Set([
    'pi-text-sm',
    'pi-text-base',
    'pi-text-lg',
    'pi-text-xl',
]);

const VOID_TAGS: ReadonlySet<string> = new Set(['br', 'hr', 'img']);

function stripControlChars(raw: string): string {
    return raw.replace(/[\u0000-\u001f\u007f]+/g, '').trim();
}

export function isSafeEditorHref(rawHref: string): boolean {
    const trimmed = stripControlChars(rawHref);
    if (!trimmed) return false;
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
    try {
        const parsed = new URL(trimmed);
        return (
            parsed.protocol === 'https:' ||
            parsed.protocol === 'http:' ||
            parsed.protocol === 'mailto:'
        );
    } catch {
        return false;
    }
}

export function isSafeEditorImageSrc(rawSrc: string): boolean {
    const trimmed = stripControlChars(rawSrc);
    if (!trimmed) return false;
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
    if (/^data:image\/(png|jpeg|jpg|gif|webp);base64,[a-z0-9+/=]+$/i.test(trimmed)) {
        return true;
    }
    try {
        const parsed = new URL(trimmed);
        return parsed.protocol === 'https:' || parsed.protocol === 'http:';
    } catch {
        return false;
    }
}

function escapeHtmlSsr(raw: string): string {
    return raw
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function sanitizeNodeInto(node: Node, targetParent: Node, doc: Document): void {
    if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent ?? '';
        if (text) {
            targetParent.appendChild(doc.createTextNode(text));
        }
        return;
    }

    if (node.nodeType !== Node.ELEMENT_NODE) {
        return;
    }

    const el = node as Element;
    const tag = el.tagName.toLowerCase();

    if (PI_EDITOR_STRIPPED_SUBTREE_TAGS.has(tag)) {
        return;
    }

    if (PI_EDITOR_ALLOWED_TAGS.has(tag)) {
        if (tag === 'img') {
            const src = el.getAttribute('src');
            if (!src || !isSafeEditorImageSrc(src)) {
                return;
            }
            const cleanImg = doc.createElement('img');
            cleanImg.setAttribute('src', src.trim());
            const alt = el.getAttribute('alt');
            if (alt !== null) {
                cleanImg.setAttribute('alt', alt);
            }
            const title = el.getAttribute('title');
            if (title) {
                cleanImg.setAttribute('title', title);
            }
            targetParent.appendChild(cleanImg);
            return;
        }

        const cleanEl = doc.createElement(tag);
        const classAttr = el.getAttribute('class');
        if (classAttr) {
            const validClasses = classAttr
                .split(/\s+/)
                .filter(
                    (token) =>
                        PI_EDITOR_ALLOWED_CLASSES.has(token) ||
                        (tag === 'code' && /^language-[\w-]+$/.test(token))
                );
            if (validClasses.length > 0) {
                cleanEl.setAttribute('class', validClasses.join(' '));
            }
        }

        if (tag === 'a') {
            const href = el.getAttribute('href');
            if (href && isSafeEditorHref(href)) {
                cleanEl.setAttribute('href', href.trim());
                cleanEl.setAttribute('rel', 'noopener noreferrer');
            }
        }

        if (!VOID_TAGS.has(tag)) {
            const children = Array.from(el.childNodes);
            for (const child of children) {
                sanitizeNodeInto(child, cleanEl, doc);
            }
        }

        targetParent.appendChild(cleanEl);
        return;
    }

    // Unwrap unknown/disallowed tags (preserve sanitized children only)
    const children = Array.from(el.childNodes);
    for (const child of children) {
        sanitizeNodeInto(child, targetParent, doc);
    }
}

/**
 * Pure allowlist HTML sanitizer for PiEditor.
 * Parses via DOMParser in the browser (no script execution) and rebuilds safe nodes.
 */
export function sanitizeEditorHtml(html: string, isBrowser: boolean): string {
    if (!html) return '';

    if (!isBrowser || typeof DOMParser === 'undefined') {
        const withoutDangerousBlocks = html
            .replace(
                /<(script|style|iframe|object|embed|svg|math|form|template|noscript)\b[^>]*>[\s\S]*?<\/\1>/gi,
                ''
            )
            .replace(/<(script|style|iframe|object|embed|svg|math|form|template|noscript)\b[^>]*\/?>/gi, '');
        return escapeHtmlSsr(withoutDangerousBlocks);
    }

    const parsedDoc = new DOMParser().parseFromString(html, 'text/html');
    const outDoc = parsedDoc.implementation.createHTMLDocument('');
    const container = outDoc.createElement('div');

    for (const child of Array.from(parsedDoc.body.childNodes)) {
        sanitizeNodeInto(child, container, outDoc);
    }

    return container.innerHTML;
}

/**
 * Converts plain text into a safe DocumentFragment containing only text nodes and <br>.
 */
export function createSafeTextFragment(text: string, doc: Document): DocumentFragment {
    const fragment = doc.createDocumentFragment();
    const lines = text.split(/\r\n|\r|\n/);
    lines.forEach((line, index) => {
        if (index > 0) {
            fragment.appendChild(doc.createElement('br'));
        }
        if (line.length > 0) {
            fragment.appendChild(doc.createTextNode(line));
        }
    });
    return fragment;
}
