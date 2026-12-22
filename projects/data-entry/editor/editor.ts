import { Listbox, Option } from '@angular/aria/listbox';
import { Toolbar, ToolbarWidget } from '@angular/aria/toolbar';
import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    PLATFORM_ID,
    afterNextRender,
    booleanAttribute,
    computed,
    effect,
    forwardRef,
    inject,
    input,
    model,
    output,
    signal,
    viewChild,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { FormValueControl } from '@angular/forms/signals';
import { IconComponent } from '@ng-pi/base/icon';
import { PiOverlayService } from '@ng-pi/base/overlay';
import {
    PI_FORM_FIELD_CONTEXT,
    PiSignalValidationError,
    providePiFormControlBridge,
} from '@ng-pi/data-entry/form';
import {
    IPiEditorDocument,
    IPiEditorTextSizeOption,
    PI_EDITOR_OUTPUT_FORMAT,
    PI_EDITOR_STATUS,
    PI_EDITOR_TEXT_SIZE_KEY,
    PI_EDITOR_VALUE,
} from './editor.types';
import { htmlToPiEditorJson, isPiEditorDocument, piEditorJsonToHtml } from './editor-json';
import { createSafeTextFragment, sanitizeEditorHtml } from './sanitize-html';

const TEXT_SIZE_OPTIONS: readonly IPiEditorTextSizeOption[] = [
    { key: 'sm', label: 'Small' },
    { key: 'base', label: 'Normal' },
    { key: 'lg', label: 'Large' },
    { key: 'h1', label: 'Heading 1' },
    { key: 'h2', label: 'Heading 2' },
    { key: 'h3', label: 'Heading 3' },
];

interface IToolbarState {
    readonly bold: boolean;
    readonly italic: boolean;
    readonly underline: boolean;
    readonly strike: boolean;
    readonly ul: boolean;
    readonly ol: boolean;
    readonly blockquote: boolean;
    readonly sizeKey: PI_EDITOR_TEXT_SIZE_KEY;
}

const DEFAULT_TOOLBAR_STATE: IToolbarState = {
    bold: false,
    italic: false,
    underline: false,
    strike: false,
    ul: false,
    ol: false,
    blockquote: false,
    sizeKey: 'base',
};

@Component({
    selector: 'pi-editor',
    imports: [IconComponent, Toolbar, ToolbarWidget, Listbox, Option],
    templateUrl: './editor.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [
        {
            provide: NG_VALUE_ACCESSOR,
            useExisting: forwardRef(() => PiEditorComponent),
            multi: true,
        },
        providePiFormControlBridge(() => PiEditorComponent),
    ],
    host: {
        class: 'pi-editor-host',
    },
})
export class PiEditorComponent implements ControlValueAccessor, FormValueControl<PI_EDITOR_VALUE> {
    private readonly _formField = inject(PI_FORM_FIELD_CONTEXT, { optional: true });
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);
    private readonly _overlay = inject(PiOverlayService);
    private readonly _isBrowser = isPlatformBrowser(this._platformId);

    private readonly _editorRef = viewChild<ElementRef<HTMLElement>>('editorRef');
    private readonly _sizeTriggerRef = viewChild<ElementRef<HTMLElement>>('sizeTriggerRef');
    private readonly _sizePanelRef = viewChild<ElementRef<HTMLElement>>('sizePanelRef');

    readonly value = model<PI_EDITOR_VALUE>('');
    readonly outputFormat = input<PI_EDITOR_OUTPUT_FORMAT>('html');
    readonly placeholder = input<string>('Write something...');
    readonly disabled = input(false, { transform: booleanAttribute });
    readonly readonly = input(false, { transform: booleanAttribute });
    readonly invalid = input(false, { transform: booleanAttribute });
    readonly touched = input(false, { transform: booleanAttribute });
    readonly required = input(false, { transform: booleanAttribute });
    readonly errors = input<readonly PiSignalValidationError[]>([]);
    readonly minHeight = input<string>('160px');
    readonly maxHeight = input<string | null>(null);
    readonly status = input<PI_EDITOR_STATUS>('default');
    readonly ariaLabel = input<string>('Rich text editor');

    readonly sizeOptions = input<readonly IPiEditorTextSizeOption[]>(TEXT_SIZE_OPTIONS);
    readonly toolbarAriaLabel = input<string>('Text formatting');
    readonly boldLabel = input<string>('Bold');
    readonly italicLabel = input<string>('Italic');
    readonly underlineLabel = input<string>('Underline');
    readonly strikeLabel = input<string>('Strikethrough');
    readonly bulletListLabel = input<string>('Bullet list');
    readonly orderedListLabel = input<string>('Numbered list');
    readonly blockquoteLabel = input<string>('Blockquote');
    readonly clearFormattingLabel = input<string>('Clear formatting');
    readonly undoLabel = input<string>('Undo');
    readonly redoLabel = input<string>('Redo');
    readonly textSizeAriaLabel = input<string>('Text size');
    readonly defaultSizeLabel = input<string>('Normal');

    readonly touch = output<void>();

    protected readonly sizeDropdownOpen = signal(false);
    protected readonly sizeCoords = signal({
        top: -9999,
        left: -9999,
        transformOrigin: 'top left',
    });

    private readonly _focused = signal(false);
    private readonly _cvaDisabled = signal(false);
    private readonly _toolbarState = signal<IToolbarState>(DEFAULT_TOOLBAR_STATE);

    private _onChange: (value: PI_EDITOR_VALUE) => void = () => undefined;
    private _onTouched: () => void = () => undefined;
    private _lastHtml = '';

    protected readonly isDisabled = computed(() => this.disabled() || this._cvaDisabled());
    protected readonly isEditable = computed(() => !this.isDisabled() && !this.readonly());

    protected readonly effectiveStatus = computed<PI_EDITOR_STATUS>(() => {
        if (this.status() === 'error' || this.invalid() || this._formField?.isInvalid()) return 'error';
        return 'default';
    });

    protected readonly ariaInvalid = computed(() =>
        this.effectiveStatus() === 'error' ? 'true' : null
    );

    protected readonly currentSizeLabel = computed(() => {
        const key = this._toolbarState().sizeKey;
        return this.sizeOptions().find((opt) => opt.key === key)?.label ?? this.defaultSizeLabel();
    });

    protected readonly currentSizeKey = computed(() => this._toolbarState().sizeKey);
    protected readonly ariaSizeValue = computed<PI_EDITOR_TEXT_SIZE_KEY[]>(() => [
        this.currentSizeKey(),
    ]);

    protected readonly wrapperClasses = computed(() => {
        const classes = ['pi-editor'];
        if (this.isDisabled()) {
            classes.push('pi-editor--disabled');
        } else {
            if (this.effectiveStatus() === 'error') classes.push('pi-editor--error');
            if (this._focused()) classes.push('pi-editor--focused');
        }
        return classes.join(' ');
    });

    protected readonly boldBtnClasses = computed(() => this._toolBtnClasses(this._toolbarState().bold));
    protected readonly italicBtnClasses = computed(() =>
        this._toolBtnClasses(this._toolbarState().italic)
    );
    protected readonly underlineBtnClasses = computed(() =>
        this._toolBtnClasses(this._toolbarState().underline)
    );
    protected readonly strikeBtnClasses = computed(() =>
        this._toolBtnClasses(this._toolbarState().strike)
    );
    protected readonly ulBtnClasses = computed(() => this._toolBtnClasses(this._toolbarState().ul));
    protected readonly olBtnClasses = computed(() => this._toolBtnClasses(this._toolbarState().ol));
    protected readonly quoteBtnClasses = computed(() =>
        this._toolBtnClasses(this._toolbarState().blockquote)
    );
    protected readonly utilBtnClasses = computed(() => this._toolBtnClasses(false));

    protected readonly sizeTriggerClasses = computed(() => {
        const classes = ['pi-editor-size-trigger'];
        if (!this.isEditable()) {
            classes.push('pi-editor-size-trigger--disabled');
        } else if (this.sizeDropdownOpen()) {
            classes.push('pi-editor-size-trigger--open');
        }
        return classes.join(' ');
    });

    constructor() {
        afterNextRender(() => {
            const val = this.value();
            const cleanHtml = this._normalizeToHtml(val, true);
            if (typeof val === 'string' && cleanHtml !== val) {
                this.value.set(cleanHtml);
            }
            this._lastHtml = cleanHtml;
            this._syncValueToDom(cleanHtml);
        });

        // Boundary 4 (external model/value updates): always sanitize before writing to DOM
        effect(() => {
            const val = this.value();
            if (!this._isBrowser) return;
            const cleanHtml = this._normalizeToHtml(val, true);
            if (typeof val === 'string' && cleanHtml !== val) {
                this.value.set(cleanHtml);
            }
            this._lastHtml = cleanHtml;
            this._syncValueToDom(cleanHtml);
        });

        effect((onCleanup) => {
            if (!this.sizeDropdownOpen()) return;
            const trigger = this._sizeTriggerRef()?.nativeElement;
            const panel = this._sizePanelRef()?.nativeElement;
            if (!trigger || !panel) return;

            const updatePosition = (): void => {
                const pos = this._overlay.computePosition(trigger, panel, 'bottom-start', 4);
                this.sizeCoords.set({
                    top: pos.top,
                    left: pos.left,
                    transformOrigin: pos.transformOrigin,
                });
            };

            updatePosition();

            const unbind = this._overlay.bindDismiss({
                panelEl: panel,
                triggerEl: trigger,
                onReposition: updatePosition,
                onDismiss: () => this.sizeDropdownOpen.set(false),
            });
            onCleanup(unbind);
        });

        effect((onCleanup) => {
            if (!this._isBrowser) return;
            const onSelectionChange = (): void => {
                if (this._focused()) {
                    this._refreshToolbarState();
                }
            };
            this._document.addEventListener('selectionchange', onSelectionChange);
            onCleanup(() =>
                this._document.removeEventListener('selectionchange', onSelectionChange)
            );
        });
    }

    private _toolBtnClasses(active: boolean): string {
        if (!this.isEditable()) {
            return 'pi-editor-tool-btn pi-editor-tool-btn--disabled';
        }
        return active
            ? 'pi-editor-tool-btn pi-editor-tool-btn--active'
            : 'pi-editor-tool-btn';
    }

    protected preventToolbarMouseDown(event: MouseEvent): void {
        event.preventDefault();
    }

    protected toggleSizeDropdown(): void {
        if (!this.isEditable()) return;
        this.sizeDropdownOpen.update((v) => !v);
    }

    protected onAriaSizeChange(values: PI_EDITOR_TEXT_SIZE_KEY[]): void {
        const key = values[0];
        if (key) {
            this.applyTextSize(key);
        }
    }

    protected applyTextSize(key: PI_EDITOR_TEXT_SIZE_KEY): void {
        if (!this._isBrowser || !this.isEditable()) return;
        const editorEl = this._editorRef()?.nativeElement;
        if (!editorEl) return;

        editorEl.focus();
        this.sizeDropdownOpen.set(false);

        if (key === 'h1' || key === 'h2' || key === 'h3') {
            this._document.execCommand('formatBlock', false, key);
            this._clearSizeClassesFromSelectionBlock(editorEl);
        } else if (key === 'base') {
            this._document.execCommand('formatBlock', false, 'p');
            this._clearSizeClassesFromSelectionBlock(editorEl);
        } else {
            const className = key === 'sm' ? 'pi-text-sm' : 'pi-text-lg';
            const sel = this._document.getSelection();
            if (sel && sel.rangeCount > 0 && !sel.getRangeAt(0).collapsed) {
                const range = sel.getRangeAt(0);
                const span = this._document.createElement('span');
                span.className = className;
                const contents = range.extractContents();
                span.appendChild(contents);
                range.insertNode(span);
                range.selectNodeContents(span);
                sel.removeAllRanges();
                sel.addRange(range);
            } else {
                this._document.execCommand('formatBlock', false, 'p');
                const block = this._findEnclosingBlock(editorEl);
                if (block) {
                    block.classList.remove('pi-text-sm', 'pi-text-base', 'pi-text-lg', 'pi-text-xl');
                    block.classList.add(className);
                }
            }
        }

        this._commitFromDom();
    }

    protected execFormat(
        command: 'bold' | 'italic' | 'underline' | 'strikeThrough' | 'insertUnorderedList' | 'insertOrderedList' | 'undo' | 'redo'
    ): void {
        if (!this._isBrowser || !this.isEditable()) return;
        const editorEl = this._editorRef()?.nativeElement;
        if (!editorEl) return;
        editorEl.focus();
        this._document.execCommand(command, false);
        this._commitFromDom();
    }

    protected toggleBlockquote(): void {
        if (!this._isBrowser || !this.isEditable()) return;
        const editorEl = this._editorRef()?.nativeElement;
        if (!editorEl) return;
        editorEl.focus();
        const nextTag = this._toolbarState().blockquote ? 'p' : 'blockquote';
        this._document.execCommand('formatBlock', false, nextTag);
        this._commitFromDom();
    }

    protected clearFormatting(): void {
        if (!this._isBrowser || !this.isEditable()) return;
        const editorEl = this._editorRef()?.nativeElement;
        if (!editorEl) return;
        editorEl.focus();
        this._document.execCommand('removeFormat', false);
        this._document.execCommand('formatBlock', false, 'p');
        this._clearSizeClassesFromSelectionBlock(editorEl);
        this._commitFromDom();
    }

    // Boundary 1: Sanitize pasted HTML or convert plain text safely
    protected onPaste(event: ClipboardEvent): void {
        event.preventDefault();
        if (!this._isBrowser || !this.isEditable()) return;

        const html = event.clipboardData?.getData('text/html') ?? '';
        const text = event.clipboardData?.getData('text/plain') ?? '';

        if (html) {
            const cleanHtml = sanitizeEditorHtml(html, true);
            if (cleanHtml) {
                const parsed = new DOMParser().parseFromString(cleanHtml, 'text/html');
                const frag = this._document.createDocumentFragment();
                while (parsed.body.firstChild) {
                    frag.appendChild(this._document.importNode(parsed.body.firstChild, true));
                }
                this._insertFragmentAtSelection(frag);
            }
        } else if (text) {
            this._insertFragmentAtSelection(createSafeTextFragment(text, this._document));
        }

        this._commitFromDom();
    }

    // Boundary 2: Block HTML/file drops; allow plain text only
    protected onDrop(event: DragEvent): void {
        event.preventDefault();
        if (!this._isBrowser || !this.isEditable()) return;

        const plain = event.dataTransfer?.getData('text/plain') ?? '';
        if (plain) {
            this._insertFragmentAtSelection(createSafeTextFragment(plain, this._document));
            this._commitFromDom();
        }
    }

    // Boundary 3: Sanitize editor HTML on input before committing model/CVA
    protected onInput(): void {
        this._commitFromDom();
    }

    protected onFocus(): void {
        this._focused.set(true);
        this._refreshToolbarState();
    }

    protected onBlur(): void {
        this._focused.set(false);
        this._onTouched();
        this.touch.emit();
    }

    protected onSelectionSync(): void {
        this._refreshToolbarState();
    }

    writeValue(value: PI_EDITOR_VALUE): void {
        if (isPiEditorDocument(value)) {
            const cleanHtml = this._normalizeToHtml(value, this._isBrowser);
            this._lastHtml = cleanHtml;
            const nextVal: PI_EDITOR_VALUE =
                this.outputFormat() === PI_EDITOR_OUTPUT_FORMAT.HTML ? cleanHtml : value;
            this.value.set(nextVal);
            this._syncValueToDom(cleanHtml);
            return;
        }
        const raw = typeof value === 'string' ? value : '';
        const cleanHtml = this._isBrowser ? sanitizeEditorHtml(raw, true) : raw;
        this._lastHtml = cleanHtml;
        const nextVal: PI_EDITOR_VALUE =
            this.outputFormat() === PI_EDITOR_OUTPUT_FORMAT.JSON ? htmlToPiEditorJson(cleanHtml) : cleanHtml;
        this.value.set(nextVal);
        this._syncValueToDom(cleanHtml);
    }

    registerOnChange(fn: (value: PI_EDITOR_VALUE) => void): void {
        this._onChange = fn;
    }

    registerOnTouched(fn: () => void): void {
        this._onTouched = fn;
    }

    setDisabledState(isDisabled: boolean): void {
        this._cvaDisabled.set(isDisabled);
    }

    private _normalizeToHtml(value: PI_EDITOR_VALUE, isBrowser: boolean): string {
        if (!value) return '';
        if (isPiEditorDocument(value)) {
            const rendered = piEditorJsonToHtml(value);
            return isBrowser ? sanitizeEditorHtml(rendered, true) : rendered;
        }
        if (typeof value === 'string') {
            return isBrowser ? sanitizeEditorHtml(value, true) : value;
        }
        return '';
    }

    private _commitFromDom(): void {
        if (!this._isBrowser) return;
        const editorEl = this._editorRef()?.nativeElement;
        if (!editorEl) return;

        const raw = editorEl.innerHTML;
        let clean = sanitizeEditorHtml(raw, true);

        const isEmptyContent =
            clean === '<br>' ||
            clean === '<p><br></p>' ||
            clean === '<div><br></div>' ||
            (editorEl.textContent?.trim() === '' &&
                !/<(ul|ol|blockquote|h1|h2|h3|h4|h5|h6|pre|hr|img)\b/i.test(clean));

        if (isEmptyContent) {
            clean = '';
        }

        if (clean !== raw) {
            editorEl.innerHTML = clean;
        }

        if (clean !== this._lastHtml) {
            this._lastHtml = clean;
            const emitted: string | IPiEditorDocument =
                this.outputFormat() === PI_EDITOR_OUTPUT_FORMAT.JSON ? htmlToPiEditorJson(clean) : clean;
            this.value.set(emitted);
            this._onChange(emitted);
        }

        this._refreshToolbarState();
    }

    private _syncValueToDom(cleanHtml: string): void {
        if (!this._isBrowser) return;
        const editorEl = this._editorRef()?.nativeElement;
        if (!editorEl) return;
        if (editorEl.innerHTML !== cleanHtml) {
            editorEl.innerHTML = cleanHtml;
        }
    }

    private _insertFragmentAtSelection(fragment: DocumentFragment): void {
        const editorEl = this._editorRef()?.nativeElement;
        if (!editorEl) return;
        editorEl.focus();

        const sel = this._document.getSelection();
        if (!sel || sel.rangeCount === 0) {
            editorEl.appendChild(fragment);
            return;
        }

        const range = sel.getRangeAt(0);
        if (!editorEl.contains(range.commonAncestorContainer)) {
            editorEl.appendChild(fragment);
            return;
        }

        range.deleteContents();
        const lastNode = fragment.lastChild;
        range.insertNode(fragment);
        if (lastNode) {
            range.setStartAfter(lastNode);
            range.collapse(true);
            sel.removeAllRanges();
            sel.addRange(range);
        }
    }

    private _findEnclosingBlock(editorEl: HTMLElement): HTMLElement | null {
        const sel = this._document.getSelection();
        let node: Node | null = sel?.anchorNode ?? null;
        while (node && node !== editorEl) {
            if (node.nodeType === Node.ELEMENT_NODE) {
                const el = node as HTMLElement;
                const tag = el.tagName.toLowerCase();
                if (['p', 'div', 'h1', 'h2', 'h3', 'blockquote', 'li'].includes(tag)) {
                    return el;
                }
            }
            node = node.parentNode;
        }
        return null;
    }

    private _clearSizeClassesFromSelectionBlock(editorEl: HTMLElement): void {
        const block = this._findEnclosingBlock(editorEl);
        if (block) {
            block.classList.remove('pi-text-sm', 'pi-text-base', 'pi-text-lg', 'pi-text-xl');
        }
    }

    private _refreshToolbarState(): void {
        if (!this._isBrowser) return;
        const editorEl = this._editorRef()?.nativeElement;
        if (!editorEl) return;

        const query = (cmd: string): boolean => {
            try {
                return this._document.queryCommandState(cmd);
            } catch {
                return false;
            }
        };

        let blockquote = false;
        let sizeKey: PI_EDITOR_TEXT_SIZE_KEY = 'base';
        const sel = this._document.getSelection();
        let node: Node | null = sel?.anchorNode ?? null;

        while (node && node !== editorEl) {
            if (node.nodeType === Node.ELEMENT_NODE) {
                const el = node as HTMLElement;
                const tag = el.tagName.toLowerCase();
                if (tag === 'blockquote') blockquote = true;
                if (tag === 'h1' || tag === 'h2' || tag === 'h3') {
                    sizeKey = tag;
                } else if (el.classList.contains('pi-text-sm')) {
                    sizeKey = 'sm';
                } else if (el.classList.contains('pi-text-lg')) {
                    sizeKey = 'lg';
                }
            }
            node = node.parentNode;
        }

        this._toolbarState.set({
            bold: query('bold'),
            italic: query('italic'),
            underline: query('underline'),
            strike: query('strikeThrough'),
            ul: query('insertUnorderedList'),
            ol: query('insertOrderedList'),
            blockquote,
            sizeKey,
        });
    }
}

export { PiEditorComponent as PiEditor };
