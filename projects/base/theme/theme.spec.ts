import { TestBed } from '@angular/core/testing';
import { PiThemeService, providePiTheme } from './theme.service';
import { computePrimaryPaletteTokens } from './theme.util';

describe('PiThemeService (runtime theme & density)', () => {
    beforeEach(() => {
        TestBed.configureTestingModule({
            providers: [
                providePiTheme({
                    preset: 'modern',
                    density: 'compact',
                    primaryColor: '#2563eb',
                    radius: 10,
                }),
            ],
        });
    });

    it('should apply density, primary color palette, and radius CSS variables to documentElement', () => {
        const svc = TestBed.inject(PiThemeService);
        expect(svc.density()).toBe('compact');
        expect(document.documentElement.getAttribute('data-density')).toBe('compact');
        expect(document.documentElement.style.getPropertyValue('--pi-control-md')).toBe('32px');
        expect(document.documentElement.style.getPropertyValue('--pi-radius-md')).toBe('10px');

        svc.resetCustomTokens();
        expect(svc.density()).toBe('default');
        expect(document.documentElement.getAttribute('data-density')).toBeNull();
    });

    it('should compute primary palette shades for light and dark modes', () => {
        const light = computePrimaryPaletteTokens('#2563eb', 'light');
        const dark = computePrimaryPaletteTokens('#2563eb', 'dark');
        expect(light?.['--pi-primary']).toBe('#2563eb');
        expect(dark?.['--pi-primary']).toBeTruthy();
        expect(dark?.['--pi-primary']).not.toBe(light?.['--pi-primary']);
    });
});
