import { DeferBlockBehavior, DeferBlockState, TestBed } from '@angular/core/testing';
import { PiDocsCodeBlock } from './docs-code-block';
import { sanitizeHighlightedHtml } from './docs-code-block.util';

describe('PiDocsCodeBlock', () => {
    it('should create and render escaped code inside the deferred block', async () => {
        await TestBed.configureTestingModule({
            imports: [PiDocsCodeBlock],
            deferBlockBehavior: DeferBlockBehavior.Manual,
        }).compileComponents();

        const fixture = TestBed.createComponent(PiDocsCodeBlock);
        fixture.componentRef.setInput('code', 'const x = 1;');
        fixture.detectChanges();

        const deferBlocks = await fixture.getDeferBlocks();
        for (const block of deferBlocks) {
            await block.render(DeferBlockState.Complete);
        }
        fixture.detectChanges();

        expect(fixture.componentInstance).toBeTruthy();
        expect(fixture.nativeElement.textContent).toContain('const x = 1;');
    });

    it('should allow highlight.js spans while escaping any injected HTML tags', () => {
        const input =
            '<span class="hljs-keyword">const</span> x = <img src="x" onerror="alert(1)"><script>alert(2)</script>;';
        const sanitized = sanitizeHighlightedHtml(input);

        expect(sanitized).toContain('<span class="hljs-keyword">const</span>');
        expect(sanitized).not.toContain('<img');
        expect(sanitized).not.toContain('<script');
        expect(sanitized).toContain('&lt;img');
        expect(sanitized).toContain('&lt;script&gt;');
    });
});
