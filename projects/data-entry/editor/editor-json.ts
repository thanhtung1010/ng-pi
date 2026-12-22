import {
    IPiEditorDocument,
    IPiEditorMark,
    IPiEditorMarkAttrs,
    IPiEditorNode,
    IPiEditorNodeAttrs,
    PI_EDITOR_MARK_TYPE,
} from './editor.types';
import {
    PI_EDITOR_ALLOWED_CLASSES,
    PI_EDITOR_STRIPPED_SUBTREE_TAGS,
    isSafeEditorHref,
    isSafeEditorImageSrc,
} from './sanitize-html';

const BLOCK_TAGS: ReadonlySet<string> = new Set([
    'p',
    'div',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'ul',
    'ol',
    'li',
    'blockquote',
    'pre',
    'hr',
]);

const HEADING_LEVELS: Readonly<Record<string, 1 | 2 | 3 | 4 | 5 | 6>> = {
    h1: 1,
    h2: 2,
    h3: 3,
    h4: 4,
    h5: 5,
    h6: 6,
};

const INLINE_MARK_TAGS: Readonly<Record<string, PI_EDITOR_MARK_TYPE>> = {
    strong: 'bold',
    b: 'bold',
    em: 'italic',
    i: 'italic',
    u: 'underline',
    s: 'strike',
    del: 'strike',
    strike: 'strike',
    code: 'code',
};

function escapeHtml(raw: string): string {
    return raw
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function unescapeHtmlEntities(raw: string): string {
    return raw
        .replace(/&lt;/g, '<')
        .replace(/&gt;/g, '>')
        .replace(/&quot;/g, '"')
        .replace(/&#39;|&apos;/g, "'")
        .replace(/&nbsp;/g, ' ')
        .replace(/&amp;/g, '&');
}

function filterAllowedClasses(classAttr: string | null | undefined): string | undefined {
    if (!classAttr) return undefined;
    const valid = classAttr
        .split(/\s+/)
        .filter((token) => PI_EDITOR_ALLOWED_CLASSES.has(token));
    return valid.length > 0 ? valid.join(' ') : undefined;
}

function sanitizeMark(mark: IPiEditorMark): IPiEditorMark | null {
    if (mark.type === 'link') {
        const rawHref = mark.attrs?.href;
        if (!rawHref || !isSafeEditorHref(rawHref)) {
            return null;
        }
        const attrs: IPiEditorMarkAttrs = {
            href: rawHref.trim(),
            rel: 'noopener noreferrer',
            ...(mark.attrs?.target === '_blank' ? { target: '_blank' } : {}),
        };
        return { type: 'link', attrs };
    }
    if (
        mark.type === 'bold' ||
        mark.type === 'italic' ||
        mark.type === 'underline' ||
        mark.type === 'strike' ||
        mark.type === 'code'
    ) {
        return { type: mark.type };
    }
    return null;
}

function appendMark(
    marks: ReadonlyArray<IPiEditorMark>,
    nextMark: IPiEditorMark
): ReadonlyArray<IPiEditorMark> {
    if (marks.some((m) => m.type === nextMark.type && m.attrs?.href === nextMark.attrs?.href)) {
        return marks;
    }
    return [...marks, nextMark];
}

function marksEqual(
    a: ReadonlyArray<IPiEditorMark> | undefined,
    b: ReadonlyArray<IPiEditorMark> | undefined
): boolean {
    const listA = a ?? [];
    const listB = b ?? [];
    if (listA.length !== listB.length) return false;
    return listA.every((mark, idx) => {
        const other = listB[idx];
        return (
            mark.type === other.type &&
            mark.attrs?.href === other.attrs?.href &&
            mark.attrs?.target === other.attrs?.target
        );
    });
}

function pushTextNode(
    out: IPiEditorNode[],
    text: string,
    marks: ReadonlyArray<IPiEditorMark>
): void {
    if (!text) return;
    const last = out[out.length - 1];
    const cleanMarks = marks.length > 0 ? marks : undefined;
    if (last && last.type === 'text' && marksEqual(last.marks, cleanMarks)) {
        out[out.length - 1] = {
            type: 'text',
            text: `${last.text ?? ''}${text}`,
            ...(cleanMarks ? { marks: cleanMarks } : {}),
        };
        return;
    }
    out.push({
        type: 'text',
        text,
        ...(cleanMarks ? { marks: cleanMarks } : {}),
    });
}

function parseDomInlineNodes(
    parentNodes: ReadonlyArray<Node>,
    marks: ReadonlyArray<IPiEditorMark>
): IPiEditorNode[] {
    const result: IPiEditorNode[] = [];
    for (const node of parentNodes) {
        if (node.nodeType === 3) {
            pushTextNode(result, node.textContent ?? '', marks);
            continue;
        }
        if (node.nodeType !== 1) continue;

        const el = node as Element;
        const tag = el.tagName.toLowerCase();

        if (PI_EDITOR_STRIPPED_SUBTREE_TAGS.has(tag)) {
            continue;
        }

        if (tag === 'br') {
            result.push({ type: 'hardBreak' });
            continue;
        }

        if (tag === 'img') {
            const src = el.getAttribute('src');
            if (src && isSafeEditorImageSrc(src)) {
                const attrs: IPiEditorNodeAttrs = {
                    src: src.trim(),
                    ...(el.getAttribute('alt') !== null ? { alt: el.getAttribute('alt') ?? '' } : {}),
                    ...(el.getAttribute('title') ? { title: el.getAttribute('title') ?? undefined } : {}),
                };
                result.push({ type: 'image', attrs });
            }
            continue;
        }

        const markType = INLINE_MARK_TAGS[tag];
        if (markType) {
            const nextMarks = appendMark(marks, { type: markType });
            result.push(...parseDomInlineNodes(Array.from(el.childNodes), nextMarks));
            continue;
        }

        if (tag === 'a') {
            const href = el.getAttribute('href');
            const nextMarks =
                href && isSafeEditorHref(href)
                    ? appendMark(marks, {
                          type: 'link',
                          attrs: {
                              href: href.trim(),
                              rel: 'noopener noreferrer',
                              ...(el.getAttribute('target') === '_blank' ? { target: '_blank' } : {}),
                          },
                      })
                    : marks;
            result.push(...parseDomInlineNodes(Array.from(el.childNodes), nextMarks));
            continue;
        }

        result.push(...parseDomInlineNodes(Array.from(el.childNodes), marks));
    }
    return result;
}

function parseDomBlockNodes(parentNodes: ReadonlyArray<Node>): IPiEditorNode[] {
    const blocks: IPiEditorNode[] = [];
    let inlineBuffer: Node[] = [];

    const flushInline = (): void => {
        if (inlineBuffer.length === 0) return;
        const inlineNodes = parseDomInlineNodes(inlineBuffer, []);
        inlineBuffer = [];
        const hasMeaningful = inlineNodes.some(
            (n) => n.type !== 'text' || (n.text ?? '').trim().length > 0
        );
        if (hasMeaningful) {
            blocks.push({ type: 'paragraph', content: inlineNodes });
        }
    };

    for (const node of parentNodes) {
        if (node.nodeType === 1) {
            const el = node as Element;
            const tag = el.tagName.toLowerCase();

            if (PI_EDITOR_STRIPPED_SUBTREE_TAGS.has(tag)) {
                continue;
            }

            if (tag === 'hr') {
                flushInline();
                blocks.push({ type: 'horizontalRule' });
                continue;
            }

            if (tag === 'img') {
                flushInline();
                const src = el.getAttribute('src');
                if (src && isSafeEditorImageSrc(src)) {
                    const attrs: IPiEditorNodeAttrs = {
                        src: src.trim(),
                        ...(el.getAttribute('alt') !== null ? { alt: el.getAttribute('alt') ?? '' } : {}),
                        ...(el.getAttribute('title') ? { title: el.getAttribute('title') ?? undefined } : {}),
                    };
                    blocks.push({ type: 'image', attrs });
                }
                continue;
            }

            if (BLOCK_TAGS.has(tag)) {
                flushInline();
                const headingLevel = HEADING_LEVELS[tag];
                if (headingLevel) {
                    const content = parseDomInlineNodes(Array.from(el.childNodes), []);
                    blocks.push({
                        type: 'heading',
                        attrs: { level: headingLevel },
                        ...(content.length > 0 ? { content } : {}),
                    });
                    continue;
                }

                if (tag === 'p' || tag === 'div') {
                    const children = Array.from(el.childNodes);
                    const hasNestedBlock = children.some(
                        (child) =>
                            child.nodeType === 1 &&
                            BLOCK_TAGS.has((child as Element).tagName.toLowerCase())
                    );
                    if (hasNestedBlock) {
                        blocks.push(...parseDomBlockNodes(children));
                    } else {
                        const cls = filterAllowedClasses(el.getAttribute('class'));
                        const content = parseDomInlineNodes(children, []);
                        blocks.push({
                            type: 'paragraph',
                            ...(cls ? { attrs: { class: cls } } : {}),
                            ...(content.length > 0 ? { content } : {}),
                        });
                    }
                    continue;
                }

                if (tag === 'ul' || tag === 'ol') {
                    const listItems: IPiEditorNode[] = [];
                    for (const child of Array.from(el.childNodes)) {
                        if (child.nodeType === 1 && (child as Element).tagName.toLowerCase() === 'li') {
                            const liChildren = Array.from(child.childNodes);
                            const liBlocks = parseDomBlockNodes(liChildren);
                            listItems.push({
                                type: 'listItem',
                                content:
                                    liBlocks.length > 0
                                        ? liBlocks
                                        : [{ type: 'paragraph', content: [] }],
                            });
                        }
                    }
                    blocks.push({
                        type: tag === 'ul' ? 'bulletList' : 'orderedList',
                        content: listItems,
                    });
                    continue;
                }

                if (tag === 'blockquote') {
                    const inner = parseDomBlockNodes(Array.from(el.childNodes));
                    blocks.push({
                        type: 'blockquote',
                        content: inner.length > 0 ? inner : [{ type: 'paragraph', content: [] }],
                    });
                    continue;
                }

                if (tag === 'pre') {
                    const codeEl = el.querySelector('code');
                    const rawLang = codeEl?.getAttribute('class')?.match(/language-([\w-]+)/)?.[1];
                    const codeText = codeEl ? (codeEl.textContent ?? '') : (el.textContent ?? '');
                    blocks.push({
                        type: 'codeBlock',
                        ...(rawLang ? { attrs: { language: rawLang } } : {}),
                        content: codeText ? [{ type: 'text', text: codeText }] : [],
                    });
                    continue;
                }

                if (tag === 'li') {
                    const liBlocks = parseDomBlockNodes(Array.from(el.childNodes));
                    blocks.push({
                        type: 'listItem',
                        content: liBlocks.length > 0 ? liBlocks : [{ type: 'paragraph', content: [] }],
                    });
                    continue;
                }
            }
        }

        inlineBuffer.push(node);
    }

    flushInline();
    return blocks;
}

/**
 * SSR fallback parser used when `DOMParser` is not available (e.g. Node SSR prerender).
 * Strips dangerous blocks and preserves plain text inside paragraphs.
 */
function htmlToPiEditorJsonSsr(html: string): IPiEditorDocument {
    const stripped = html
        .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<iframe\b[^>]*>[\s\S]*?<\/iframe>/gi, '');

    const text = unescapeHtmlEntities(stripped.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim());
    if (!text) {
        return { type: 'doc', content: [] };
    }
    return {
        type: 'doc',
        content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
    };
}

/**
 * Type guard verifying whether a value is a structured `IPiEditorDocument`.
 */
export function isPiEditorDocument(value: unknown): value is IPiEditorDocument {
    if (typeof value !== 'object' || value === null) return false;
    const candidate = value as Partial<IPiEditorDocument>;
    return candidate.type === 'doc' && Array.isArray(candidate.content);
}

/**
 * Converts HTML into a normalized, sanitized `IPiEditorDocument` JSON structure.
 * Zero-dependency and SSR-safe.
 */
export function htmlToPiEditorJson(html: string): IPiEditorDocument {
    if (!html || !html.trim()) {
        return { type: 'doc', content: [] };
    }

    if (typeof DOMParser === 'undefined') {
        return htmlToPiEditorJsonSsr(html);
    }

    const parsedDoc = new DOMParser().parseFromString(html, 'text/html');
    const content = parseDomBlockNodes(Array.from(parsedDoc.body.childNodes));
    return { type: 'doc', content };
}

function renderInlineMarks(html: string, marks: ReadonlyArray<IPiEditorMark> | undefined): string {
    if (!marks || marks.length === 0) return html;
    let out = html;
    for (const rawMark of marks) {
        const mark = sanitizeMark(rawMark);
        if (!mark) continue;
        switch (mark.type) {
            case 'bold':
                out = `<strong>${out}</strong>`;
                break;
            case 'italic':
                out = `<em>${out}</em>`;
                break;
            case 'underline':
                out = `<u>${out}</u>`;
                break;
            case 'strike':
                out = `<s>${out}</s>`;
                break;
            case 'code':
                out = `<code>${out}</code>`;
                break;
            case 'link': {
                const href = escapeHtml(mark.attrs?.href ?? '');
                const targetAttr = mark.attrs?.target === '_blank' ? ' target="_blank"' : '';
                out = `<a href="${href}" rel="noopener noreferrer"${targetAttr}>${out}</a>`;
                break;
            }
        }
    }
    return out;
}

function renderNodeToHtml(node: IPiEditorNode): string {
    const childrenHtml = (node.content ?? []).map(renderNodeToHtml).join('');

    switch (node.type) {
        case 'doc':
            return childrenHtml;

        case 'paragraph': {
            const cls = filterAllowedClasses(node.attrs?.class);
            const clsAttr = cls ? ` class="${escapeHtml(cls)}"` : '';
            return `<p${clsAttr}>${childrenHtml}</p>`;
        }

        case 'heading': {
            const rawLevel = node.attrs?.level ?? 2;
            const level = rawLevel >= 1 && rawLevel <= 6 ? rawLevel : 2;
            return `<h${level}>${childrenHtml}</h${level}>`;
        }

        case 'bulletList':
            return `<ul>${childrenHtml}</ul>`;

        case 'orderedList':
            return `<ol>${childrenHtml}</ol>`;

        case 'listItem':
            return `<li>${childrenHtml}</li>`;

        case 'blockquote':
            return `<blockquote>${childrenHtml}</blockquote>`;

        case 'codeBlock': {
            const lang = node.attrs?.language?.replace(/[^\w-]/g, '') ?? '';
            const langAttr = lang ? ` class="language-${escapeHtml(lang)}"` : '';
            const codeText = (node.content ?? [])
                .filter((child) => child.type === 'text')
                .map((child) => escapeHtml(child.text ?? ''))
                .join('');
            return `<pre><code${langAttr}>${codeText}</code></pre>`;
        }

        case 'horizontalRule':
            return '<hr>';

        case 'image': {
            const src = node.attrs?.src;
            if (!src || !isSafeEditorImageSrc(src)) {
                return '';
            }
            const altAttr =
                node.attrs?.alt !== undefined ? ` alt="${escapeHtml(node.attrs.alt)}"` : '';
            const titleAttr = node.attrs?.title
                ? ` title="${escapeHtml(node.attrs.title)}"`
                : '';
            return `<img src="${escapeHtml(src.trim())}"${altAttr}${titleAttr}>`;
        }

        case 'hardBreak':
            return '<br>';

        case 'text': {
            const escaped = escapeHtml(node.text ?? '');
            return renderInlineMarks(escaped, node.marks);
        }

        default:
            return '';
    }
}

/**
 * Converts a structured `IPiEditorDocument` JSON object into strictly sanitized HTML.
 * Zero-dependency and SSR-safe.
 */
export function piEditorJsonToHtml(doc: IPiEditorDocument): string {
    if (!isPiEditorDocument(doc) || doc.content.length === 0) {
        return '';
    }
    return renderNodeToHtml(doc);
}
