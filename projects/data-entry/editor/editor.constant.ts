import {
    IPiEditorTextSizeOption,
    PI_EDITOR_TEXT_SIZE_KEY,
} from './editor.types';

export const TEXT_SIZE_OPTIONS: readonly IPiEditorTextSizeOption[] = [
    { key: 'sm', label: 'Small' },
    { key: 'base', label: 'Normal' },
    { key: 'lg', label: 'Large' },
    { key: 'h1', label: 'Heading 1' },
    { key: 'h2', label: 'Heading 2' },
    { key: 'h3', label: 'Heading 3' },
];

export interface IToolbarState {
    readonly bold: boolean;
    readonly italic: boolean;
    readonly underline: boolean;
    readonly strike: boolean;
    readonly ul: boolean;
    readonly ol: boolean;
    readonly blockquote: boolean;
    readonly sizeKey: PI_EDITOR_TEXT_SIZE_KEY;
}

export const DEFAULT_TOOLBAR_STATE: IToolbarState = {
    bold: false,
    italic: false,
    underline: false,
    strike: false,
    ul: false,
    ol: false,
    blockquote: false,
    sizeKey: 'base',
};
