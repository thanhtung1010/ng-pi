import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DocsFooterComponent } from './docs-footer';
import { DOCS_FEEDBACK_CATEGORY } from './docs-footer.types';
import {
    buildFeedbackGithubIssueUrl,
    buildFeedbackMailtoUrl,
    isSafeFooterHref,
} from './docs-footer.util';

describe('DocsFooterComponent', () => {
    let fixture: ComponentFixture<DocsFooterComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [DocsFooterComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(DocsFooterComponent);
        fixture.detectChanges();
    });

    it('should create and render 3-column footer with signature and safe links', () => {
        const el: HTMLElement = fixture.nativeElement;
        const text = el.textContent as string;
        expect(fixture.componentInstance).toBeTruthy();
        expect(text).toContain('Resources');
        expect(text).toContain('Contact');
        expect(text).toContain('Help');
        expect(text).toContain('fl-pi');
        expect(text).toContain('Flutter');
        expect(text).toContain('Send Feedback');
        expect(text).toContain('Made with ❤️ by Tùng Trịnh');

        const navs = el.querySelectorAll('nav[aria-label]');
        expect(navs.length).toBe(3);

        const anchors = Array.from(el.querySelectorAll('a'));
        expect(anchors.length).toBeGreaterThan(0);
        for (const anchor of anchors) {
            const href = anchor.getAttribute('href') ?? '';
            expect(isSafeFooterHref(href)).toBe(true);
            if (anchor.getAttribute('target') === '_blank') {
                expect(anchor.getAttribute('rel')).toBe('noopener noreferrer');
            }
        }
    });

    it('should open accessible feedback modal, build encoded links, and close on Escape', async () => {
        const el: HTMLElement = fixture.nativeElement;
        const buttons = Array.from(el.querySelectorAll('button'));
        const feedbackBtn = buttons.find((btn) =>
            btn.textContent?.includes('Send Feedback')
        );
        expect(feedbackBtn).toBeTruthy();

        feedbackBtn!.click();
        fixture.detectChanges();
        await fixture.whenStable();
        fixture.detectChanges();

        const dialog = document.querySelector('[role="dialog"][aria-modal="true"]');
        expect(dialog).toBeTruthy();

        const links = Array.from(document.querySelectorAll('a'));
        const githubLink = links.find(
            (a) =>
                a.href.includes('github.com/thanhtung1010/ng-pi/issues/new') &&
                a.href.includes('Active%20Preset')
        );
        const mailtoLink = links.find(
            (a) =>
                a.href.startsWith('mailto:tungthedev@gmail.com?') &&
                a.href.includes('Library%20Version')
        );
        expect(githubLink).toBeTruthy();
        expect(githubLink!.getAttribute('rel')).toBe('noopener noreferrer');
        expect(mailtoLink).toBeTruthy();

        document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
        fixture.detectChanges();
        expect(document.querySelector('[role="dialog"][aria-modal="true"]')).toBeNull();
    });

    it('should strictly encode user-entered feedback fields and reject unsafe URL schemes', () => {
        expect(isSafeFooterHref('https://ng-pi.tfe.id.vn/llms.txt')).toBe(true);
        expect(isSafeFooterHref('mailto:tungthedev@gmail.com')).toBe(true);
        expect(isSafeFooterHref('javascript:alert(1)')).toBe(false);
        expect(isSafeFooterHref('data:text/html,<script>alert(1)</script>')).toBe(false);
        expect(isSafeFooterHref('http://insecure.example.com')).toBe(false);
        expect(isSafeFooterHref('//evil.example.com')).toBe(false);

        const payload = {
            category: DOCS_FEEDBACK_CATEGORY.BUG_REPORT,
            rating: 4,
            message: 'Broken query & hash #1 ?foo=bar <script>alert(1)</script>',
            version: 'v1.10.1',
            preset: 'pixel',
            density: 'compact',
            themeMode: 'dark',
        };

        const ghUrl = buildFeedbackGithubIssueUrl(payload);
        const mailUrl = buildFeedbackMailtoUrl(payload);

        expect(ghUrl).toContain(encodeURIComponent(payload.message));
        expect(ghUrl).not.toContain('<script>');
        expect(mailUrl).toContain(encodeURIComponent(payload.message));
        expect(mailUrl).not.toContain('+');
        expect(mailUrl).not.toContain('<script>');
    });
});
