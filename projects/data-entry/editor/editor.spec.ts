import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormField, form } from '@angular/forms/signals';
import { PiEditorComponent } from './editor';
import { htmlToPiEditorJson, isPiEditorDocument, piEditorJsonToHtml } from './editor-json';
import { IPiEditorDocument, PI_EDITOR_VALUE } from './editor.types';
import { sanitizeEditorHtml } from './sanitize-html';

@Component({
    imports: [PiEditorComponent, FormField],
    template: `<pi-editor [formField]="modelForm.content" outputFormat="json" />`,
})
class TestEditorSignalFormHost {
    readonly state = signal<{ content: PI_EDITOR_VALUE }>({ content: '' });
    readonly modelForm = form(this.state);
}

describe('PiEditorComponent, sanitizeEditorHtml & JSON converters', () => {
    let fixture: ComponentFixture<PiEditorComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiEditorComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(PiEditorComponent);
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should strip dangerous tags/attributes while preserving safe formatting', () => {
        const dirty =
            '<img src=x onerror=alert(1)><script>alert(1)</script><p style="color:red" onclick="evil()"><strong>Safe</strong> text</p><span class="pi-text-lg evil-cls">Heading</span>';
        const clean = sanitizeEditorHtml(dirty, true);

        expect(clean).not.toContain('script');
        expect(clean).not.toContain('onerror');
        expect(clean).not.toContain('onclick');
        expect(clean).not.toContain('style=');
        expect(clean).not.toContain('evil-cls');
        expect(clean).toContain('<p><strong>Safe</strong> text</p>');
        expect(clean).toContain('<span class="pi-text-lg">Heading</span>');
    });

    it('should strip javascript: hrefs and iframe/object/embed tags', () => {
        const dirty =
            '<iframe src="https://evil.test"></iframe><a href="javascript:alert(1)">Bad</a><a href="https://angular.dev">Good</a>';
        const clean = sanitizeEditorHtml(dirty, true);

        expect(clean).not.toContain('iframe');
        expect(clean).not.toContain('javascript:');
        expect(clean).toContain('<a>Bad</a>');
        expect(clean).toContain('<a href="https://angular.dev" rel="noopener noreferrer">Good</a>');
    });

    it('should strip svg, math, form, style, srcdoc, vbscript:, and control-char obfuscated URLs', () => {
        const dirty =
            '<svg onload="alert(1)"><script>alert(2)</script></svg>' +
            '<math><mtext>x</mtext></math>' +
            '<form action="https://evil.test"><input name="pw"></form>' +
            '<style>body{display:none}</style>' +
            '<iframe srcdoc="<script>alert(3)</script>"></iframe>' +
            '<a href="java\tscript:alert(4)" target="_blank">Ctrl</a>' +
            '<a href="vbscript:msgbox(1)">Vb</a>' +
            '<img src="data:text/html,<script>alert(5)</script>" alt="x">';
        const clean = sanitizeEditorHtml(dirty, true);

        expect(clean).not.toContain('<svg');
        expect(clean).not.toContain('<math');
        expect(clean).not.toContain('<form');
        expect(clean).not.toContain('<style');
        expect(clean).not.toContain('srcdoc');
        expect(clean).not.toContain('javascript:');
        expect(clean).not.toContain('vbscript:');
        expect(clean).not.toContain('data:text/html');
    });

    it('should sanitize values passed through writeValue', () => {
        fixture.componentInstance.writeValue('<script>alert(1)</script><p><b>Hello</b></p>');
        fixture.detectChanges();

        expect(fixture.componentInstance.value()).toBe('<p><b>Hello</b></p>');
    });

    it('should round-trip structured HTML -> JSON -> HTML cleanly', () => {
        const html =
            '<h2>Release Notes</h2>' +
            '<p>Read <strong>bold</strong>, <em>italic</em>, <u>underlined</u>, <s>struck</s>, <code>code()</code>, and <a href="https://angular.dev">docs</a>.</p>' +
            '<ul><li><p>Item A</p></li><li><p>Item B</p></li></ul>' +
            '<ol><li><p>Step 1</p></li></ol>' +
            '<blockquote><p>Quoted text</p></blockquote>' +
            '<pre><code class="language-ts">const x = 1;</code></pre>' +
            '<hr>' +
            '<img src="https://example.com/pic.png" alt="Sample">';

        const doc = htmlToPiEditorJson(html);
        expect(isPiEditorDocument(doc)).toBe(true);
        expect(doc.type).toBe('doc');
        expect(doc.content.map((n) => n.type)).toEqual([
            'heading',
            'paragraph',
            'bulletList',
            'orderedList',
            'blockquote',
            'codeBlock',
            'horizontalRule',
            'image',
        ]);

        const rendered = piEditorJsonToHtml(doc);
        expect(rendered).toContain('<h2>Release Notes</h2>');
        expect(rendered).toContain('<strong>bold</strong>');
        expect(rendered).toContain('<em>italic</em>');
        expect(rendered).toContain('<u>underlined</u>');
        expect(rendered).toContain('<s>struck</s>');
        expect(rendered).toContain('<code>code()</code>');
        expect(rendered).toContain('<a href="https://angular.dev" rel="noopener noreferrer">docs</a>');
        expect(rendered).toContain('<ul><li><p>Item A</p></li><li><p>Item B</p></li></ul>');
        expect(rendered).toContain('<ol><li><p>Step 1</p></li></ol>');
        expect(rendered).toContain('<blockquote><p>Quoted text</p></blockquote>');
        expect(rendered).toContain('<pre><code class="language-ts">const x = 1;</code></pre>');
        expect(rendered).toContain('<hr>');
        expect(rendered).toContain('<img src="https://example.com/pic.png" alt="Sample">');

        const secondDoc = htmlToPiEditorJson(rendered);
        expect(secondDoc).toEqual(doc);
    });

    it('should sanitize unsafe links and images inside piEditorJsonToHtml', () => {
        const unsafeDoc: IPiEditorDocument = {
            type: 'doc',
            content: [
                {
                    type: 'paragraph',
                    content: [
                        {
                            type: 'text',
                            text: 'Bad link',
                            marks: [{ type: 'link', attrs: { href: 'javascript:alert(1)' } }],
                        },
                    ],
                },
                {
                    type: 'image',
                    attrs: { src: 'javascript:alert(1)', alt: 'Evil' },
                },
            ],
        };

        const html = piEditorJsonToHtml(unsafeDoc);
        expect(html).toBe('<p>Bad link</p>');
        expect(html).not.toContain('javascript:');
        expect(html).not.toContain('<img');
    });

    it('should render JSON document input in both editable and readonly modes', () => {
        const doc: IPiEditorDocument = {
            type: 'doc',
            content: [
                { type: 'heading', attrs: { level: 3 }, content: [{ type: 'text', text: 'Summary' }] },
                {
                    type: 'paragraph',
                    content: [
                        { type: 'text', text: 'Verified ', marks: [{ type: 'bold' }] },
                        { type: 'text', text: 'output.' },
                    ],
                },
            ],
        };

        fixture.componentRef.setInput('outputFormat', 'json');
        fixture.componentInstance.value.set(doc);
        fixture.detectChanges();

        const editorEl = fixture.nativeElement.querySelector('.pi-editor-content') as HTMLElement;
        expect(editorEl.getAttribute('contenteditable')).toBe('true');
        expect(editorEl.innerHTML).toBe('<h3>Summary</h3><p><strong>Verified </strong>output.</p>');

        fixture.componentRef.setInput('readonly', true);
        fixture.detectChanges();

        expect(editorEl.getAttribute('contenteditable')).toBe('false');
        expect(editorEl.innerHTML).toBe('<h3>Summary</h3><p><strong>Verified </strong>output.</p>');
    });

    it('should emit IPiEditorDocument via value and CVA when outputFormat is json', () => {
        let lastCvaValue: PI_EDITOR_VALUE = null;
        fixture.componentRef.setInput('outputFormat', 'json');
        fixture.componentInstance.registerOnChange((val) => {
            lastCvaValue = val;
        });
        fixture.detectChanges();

        const editorEl = fixture.nativeElement.querySelector('.pi-editor-content') as HTMLElement;
        editorEl.innerHTML = '<p>Hello <strong>JSON</strong></p>';
        editorEl.dispatchEvent(new Event('input'));
        fixture.detectChanges();

        const modelVal = fixture.componentInstance.value();
        expect(isPiEditorDocument(modelVal)).toBe(true);
        expect(isPiEditorDocument(lastCvaValue)).toBe(true);
        expect(modelVal).toEqual({
            type: 'doc',
            content: [
                {
                    type: 'paragraph',
                    content: [
                        { type: 'text', text: 'Hello ' },
                        { type: 'text', text: 'JSON', marks: [{ type: 'bold' }] },
                    ],
                },
            ],
        });
    });

    it('should integrate with signal forms [formField] directive', async () => {
        const hostFixture = TestBed.createComponent(TestEditorSignalFormHost);
        hostFixture.detectChanges();

        const editorEl = hostFixture.nativeElement.querySelector('.pi-editor-content') as HTMLElement;
        editorEl.innerHTML = '<p>Signal form content</p>';
        editorEl.dispatchEvent(new Event('input'));
        hostFixture.detectChanges();

        const current = hostFixture.componentInstance.state().content;
        expect(isPiEditorDocument(current)).toBe(true);
        if (isPiEditorDocument(current)) {
            expect(piEditorJsonToHtml(current)).toBe('<p>Signal form content</p>');
        }
    });
});
