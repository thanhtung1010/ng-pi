export const PI_EDITOR_STATUS = {
    DEFAULT: 'default',
    ERROR: 'error',
} as const;
export type PI_EDITOR_STATUS = (typeof PI_EDITOR_STATUS)[keyof typeof PI_EDITOR_STATUS];

export const PI_EDITOR_TEXT_SIZE_KEY = {
    SM: 'sm',
    BASE: 'base',
    LG: 'lg',
    H1: 'h1',
    H2: 'h2',
    H3: 'h3',
} as const;
export type PI_EDITOR_TEXT_SIZE_KEY =
    (typeof PI_EDITOR_TEXT_SIZE_KEY)[keyof typeof PI_EDITOR_TEXT_SIZE_KEY];

export const PI_EDITOR_OUTPUT_FORMAT = {
    HTML: 'html',
    JSON: 'json',
} as const;
export type PI_EDITOR_OUTPUT_FORMAT =
    (typeof PI_EDITOR_OUTPUT_FORMAT)[keyof typeof PI_EDITOR_OUTPUT_FORMAT];
export const PI_EDITOR_OUTPUT_FORMATS: ReadonlySet<string> = new Set(
    Object.values(PI_EDITOR_OUTPUT_FORMAT)
);
export function isPiEditorOutputFormat(value: unknown): value is PI_EDITOR_OUTPUT_FORMAT {
    return typeof value === 'string' && PI_EDITOR_OUTPUT_FORMATS.has(value);
}

export const PI_EDITOR_MARK_TYPE = {
    BOLD: 'bold',
    ITALIC: 'italic',
    UNDERLINE: 'underline',
    STRIKE: 'strike',
    CODE: 'code',
    LINK: 'link',
} as const;
export type PI_EDITOR_MARK_TYPE = (typeof PI_EDITOR_MARK_TYPE)[keyof typeof PI_EDITOR_MARK_TYPE];

export const PI_EDITOR_NODE_TYPE = {
    DOC: 'doc',
    PARAGRAPH: 'paragraph',
    HEADING: 'heading',
    BULLET_LIST: 'bulletList',
    ORDERED_LIST: 'orderedList',
    LIST_ITEM: 'listItem',
    BLOCKQUOTE: 'blockquote',
    CODE_BLOCK: 'codeBlock',
    HORIZONTAL_RULE: 'horizontalRule',
    IMAGE: 'image',
    TEXT: 'text',
    HARD_BREAK: 'hardBreak',
} as const;
export type PI_EDITOR_NODE_TYPE = (typeof PI_EDITOR_NODE_TYPE)[keyof typeof PI_EDITOR_NODE_TYPE];

export interface IPiEditorMarkAttrs {
    readonly href?: string;
    readonly rel?: string;
    readonly target?: string;
}

export interface IPiEditorMark {
    readonly type: PI_EDITOR_MARK_TYPE;
    readonly attrs?: IPiEditorMarkAttrs;
}

export interface IPiEditorNodeAttrs {
    readonly level?: 1 | 2 | 3 | 4 | 5 | 6;
    readonly src?: string;
    readonly alt?: string;
    readonly title?: string;
    readonly language?: string;
    readonly class?: string;
}

export interface IPiEditorNode {
    readonly type: PI_EDITOR_NODE_TYPE;
    readonly attrs?: IPiEditorNodeAttrs;
    readonly text?: string;
    readonly marks?: ReadonlyArray<IPiEditorMark>;
    readonly content?: ReadonlyArray<IPiEditorNode>;
}

export interface IPiEditorDocument {
    readonly type: 'doc';
    readonly content: ReadonlyArray<IPiEditorNode>;
}

export type PI_EDITOR_VALUE = string | IPiEditorDocument | null;

export interface IPiEditorTextSizeOption {
    readonly key: PI_EDITOR_TEXT_SIZE_KEY;
    readonly label: string;
}
