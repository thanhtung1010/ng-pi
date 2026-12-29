import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DocsFooterComponent } from './docs-footer';

describe('DocsFooterComponent', () => {
    let fixture: ComponentFixture<DocsFooterComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [DocsFooterComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(DocsFooterComponent);
        fixture.detectChanges();
    });

    it('should create and render 3-column footer with signature', () => {
        const text = fixture.nativeElement.textContent as string;
        expect(fixture.componentInstance).toBeTruthy();
        expect(text).toContain('Resources');
        expect(text).toContain('Contact');
        expect(text).toContain('Help');
        expect(text).toContain('fl-pi');
        expect(text).toContain('Flutter');
        expect(text).toContain('Send Feedback');
        expect(text).toContain('Made with ❤️ by Tùng Trịnh');
    });

    it('should open feedback modal and generate pre-populated GitHub and mailto links', async () => {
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

        const links = Array.from(document.querySelectorAll('a'));
        const githubLink = links.find((a) =>
            a.href.includes('github.com/thanhtung1010/ng-pi/issues/new') &&
            a.href.includes('Active+Preset')
        );
        const mailtoLink = links.find((a) =>
            a.href.startsWith('mailto:tungthedev@gmail.com?') &&
            a.href.includes('Library+Version')
        );
        expect(githubLink).toBeTruthy();
        expect(mailtoLink).toBeTruthy();
    });
});
