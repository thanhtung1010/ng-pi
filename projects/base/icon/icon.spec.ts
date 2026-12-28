import { ComponentFixture, TestBed } from '@angular/core/testing';
import { IconComponent } from './icon';
import { IconService } from './icon.service';
import { providePiIcon } from './icon.tokens';

describe('IconComponent', () => {
    let fixture: ComponentFixture<IconComponent>;
    let service: IconService;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [IconComponent],
            providers: [
                providePiIcon({
                    defaultSize: 20,
                    symbolPrefix: 'icon-',
                }),
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(IconComponent);
        service = TestBed.inject(IconService);
    });

    it('should create', () => {
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should render sprite <use> with configured symbol prefix', () => {
        fixture.componentRef.setInput('name', 'rocket');
        fixture.detectChanges();

        const useEl = fixture.nativeElement.querySelector('use');
        expect(useEl?.getAttribute('href')).toBe('#icon-rocket');
        expect(fixture.nativeElement.style.width).toBe('20px');
        expect(fixture.nativeElement.style.height).toBe('20px');
        expect(fixture.nativeElement.getAttribute('aria-hidden')).toBe('true');
    });

    it('should expose label accessibility and transform inputs', () => {
        fixture.componentRef.setInput('name', 'sparkles');
        fixture.componentRef.setInput('label', 'Sparkles icon');
        fixture.componentRef.setInput('size', 28);
        fixture.componentRef.setInput('rotate', 90);
        fixture.detectChanges();

        expect(fixture.nativeElement.querySelector('svg')).toBeTruthy();
        expect(fixture.nativeElement.getAttribute('role')).toBe('img');
        expect(fixture.nativeElement.getAttribute('aria-label')).toBe('Sparkles icon');
        expect(fixture.nativeElement.style.width).toBe('28px');
        expect(fixture.nativeElement.className).toContain('pi-icon');
    });

    it('should strip unsafe script tags when sanitizing svg', () => {
        const sanitized = service.sanitizeSvg(
            '<svg viewBox="0 0 24 24"><script>alert(1)</script><path onload="alert(2)" d="M0 0h24v24H0z"/></svg>'
        );

        expect(sanitized).not.toContain('<script');
        expect(sanitized).not.toContain('onload');
    });

    it('should strip style, animate, foreignObject, vbscript:, and control-char obfuscated javascript: hrefs in svg', () => {
        const sanitized = service.sanitizeSvg(
            '<svg viewBox="0 0 24 24">' +
                '<style>body{background:url(javascript:alert(1))}</style>' +
                '<animate attributeName="href" values="javascript:alert(2)" />' +
                '<foreignObject><div>evil</div></foreignObject>' +
                '<a href="java\tscript:alert(3)"><path d="M0 0"/></a>' +
                '<a xlink:href="vbscript:msgbox(1)"><path d="M1 1"/></a>' +
                '<a href="data:text/html,<script>alert(4)</script>"><path d="M2 2"/></a>' +
                '</svg>'
        );

        expect(sanitized).not.toContain('<style');
        expect(sanitized).not.toContain('<animate');
        expect(sanitized).not.toContain('foreignObject');
        expect(sanitized).not.toContain('javascript:');
        expect(sanitized).not.toContain('vbscript:');
        expect(sanitized).not.toContain('data:text/html');
    });

    it('should strip external hrefs, animateTransform, feImage, and url() inline styles in svg', () => {
        const sanitized = service.sanitizeSvg(
            '<svg viewBox="0 0 24 24">' +
                '<animateTransform attributeName="transform" type="rotate" from="0" to="360" />' +
                '<feImage href="https://evil.example/tracker.png" />' +
                '<use href="https://evil.example/sprite.svg#icon" />' +
                '<use href="#local-symbol" />' +
                '<path style="fill:url(https://evil.example/a)" d="M0 0" />' +
                '</svg>'
        );

        expect(sanitized).not.toContain('animateTransform');
        expect(sanitized).not.toContain('feImage');
        expect(sanitized).not.toContain('https://evil.example');
        expect(sanitized).toContain('#local-symbol');
    });
});
