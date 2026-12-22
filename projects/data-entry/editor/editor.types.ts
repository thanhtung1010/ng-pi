export type PI_EDITOR_STATUS = 'default' | 'error';

export type PI_EDITOR_TEXT_SIZE_KEY = 'sm' | 'base' | 'lg' | 'h1' | 'h2' | 'h3';

export type PI_EDITOR_OUTPUT_FORMAT = 'html' | 'json';

export type PI_EDITOR_MARK_TYPE =
    | 'bold'
    | 'italic'
    | 'underline'
    | 'strike'
    | 'code'
    | 'link';

export type PI_EDITOR_NODE_TYPE =
    | 'doc'
    | 'paragraph'
    | 'heading'
    | 'bulletList'
    | 'orderedList'
    | 'listItem'
    | 'blockquote'
    | 'codeBlock'
    | 'horizontalRule'
    | 'image'
    | 'text'
    | 'hardBreak';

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
