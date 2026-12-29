import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ThemeStudioPageComponent } from './theme-studio';
import { ThemeStudioService } from '../../services/theme-studio.service';
import {
    buildThemeStudioCssSnippet,
    sanitizeCssColorValue,
    sanitizeCssTokenValue,
} from '../../services/theme-studio.util';

describe('ThemeStudioPageComponent', () => {
    let fixture: ComponentFixture<ThemeStudioPageComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [ThemeStudioPageComponent],
        }).compileComponents();

        fixture = TestBed.createComponent(ThemeStudioPageComponent);
        fixture.detectChanges();
    });

    it('should create and render live CSS snippet', () => {
        expect(fixture.componentInstance).toBeTruthy();
        const text = fixture.nativeElement.textContent as string;
        expect(text).toContain('Theme Studio');
        expect(text).toContain('Generated CSS Custom Properties');
        expect(text).toContain('--pi-');
    });

    it('should reject CSS injection payloads in token and color sanitizers', () => {
        const payloads = [
            '#fff; } body { background: red }',
            'url(https://evil.test/steal.svg)',
            'expression(alert(1))',
            'red; --pi-bg: url(javascript:alert(1))',
            '#123456\n} body { display: none }',
            '@import url("https://evil.test/x.css")',
        ];

        for (const payload of payloads) {
            expect(sanitizeCssTokenValue(payload)).toBeNull();
            expect(sanitizeCssColorValue(payload)).toBeNull();
        }

        expect(sanitizeCssColorValue('#6622cc')).toBe('#6622cc');
        expect(sanitizeCssColorValue('rgb(102, 34, 204)')).toBe('rgb(102, 34, 204)');

        const studio = TestBed.inject(ThemeStudioService);
        studio.setCustomSurfaceColor('#fff; } body { background: url(https://evil.test) }');
        studio.setPrimaryColor('expression(alert(1))');
        expect(studio.customSurfaceColor()).toBeNull();

        const css = buildThemeStudioCssSnippet({
            resolvedTheme: 'light',
            preset: 'modern',
            density: 'default',
            primaryColor: '#fff; } body { color: red }',
            surfaceColor: 'url(https://evil.test/a.png)',
            canvasColor: 'expression(1)',
            subtleColor: null,
            radius: 8,
        });
        expect(css).not.toContain('url(');
        expect(css).not.toContain('expression(');
        expect(css).not.toContain('body {');
    });
});
