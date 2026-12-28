import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import {
    PI_DENSITY_OVERRIDE_KEYS,
    PI_PRIMARY_OVERRIDE_KEYS,
    PI_RADIUS_OVERRIDE_KEYS,
} from './theme.constant';
import {
    PI_THEME_INIT_SCRIPT,
    getPiThemeInitScript,
} from './theme-init';
import { PiThemeService, providePiTheme } from './theme.service';
import {
    computePrimaryPaletteTokens,
    parseHexColor,
} from './theme.util';

function resetDocumentTheme(): void {
    const root = document.documentElement;
    root.removeAttribute('data-theme');
    root.removeAttribute('data-theme-preset');
    root.removeAttribute('data-density');
    for (const key of [
        ...PI_DENSITY_OVERRIDE_KEYS,
        ...PI_PRIMARY_OVERRIDE_KEYS,
        ...PI_RADIUS_OVERRIDE_KEYS,
    ]) {
        root.style.removeProperty(key);
    }
    try {
        localStorage.removeItem('pi-theme');
        localStorage.removeItem('pi-theme-preset');
        localStorage.removeItem('pi-theme-density');
    } catch {
        // Ignore storage errors in cleanup.
    }
}

describe('PiThemeService (runtime theme, preset & density)', () => {
    beforeEach(() => {
        resetDocumentTheme();
    });

    afterEach(() => {
        vi.restoreAllMocks();
        resetDocumentTheme();
    });

    it('should initialize from providePiTheme and apply DOM attributes & CSS variables', () => {
        TestBed.configureTestingModule({
            providers: [
                providePiTheme({
                    defaultMode: 'light',
                    preset: 'modern',
                    density: 'compact',
                    primaryColor: '#2563eb',
                    radius: 10,
                }),
            ],
        });

        const svc = TestBed.inject(PiThemeService);
        const root = document.documentElement;

        expect(svc.mode()).toBe('light');
        expect(svc.resolvedTheme()).toBe('light');
        expect(svc.isDark()).toBe(false);
        expect(svc.preset()).toBe('modern');
        expect(svc.density()).toBe('compact');
        expect(svc.primaryColor()).toBe('#2563eb');
        expect(svc.radius()).toBe(10);

        expect(root.getAttribute('data-theme')).toBe('light');
        expect(root.getAttribute('data-theme-preset')).toBeNull();
        expect(root.getAttribute('data-density')).toBe('compact');

        expect(root.style.getPropertyValue('--pi-spacing')).toBe('3.5px');
        expect(root.style.getPropertyValue('--pi-control-sm')).toBe('28px');
        expect(root.style.getPropertyValue('--pi-control-md')).toBe('32px');
        expect(root.style.getPropertyValue('--pi-control-lg')).toBe('36px');
        expect(root.style.getPropertyValue('--pi-input-height')).toBe('36px');

        expect(root.style.getPropertyValue('--pi-primary')).toBe('#2563eb');
        expect(root.style.getPropertyValue('--pi-radius-sm')).toBe('8px');
        expect(root.style.getPropertyValue('--pi-radius-md')).toBe('10px');
        expect(root.style.getPropertyValue('--pi-radius-lg')).toBe('12px');
        expect(root.style.getPropertyValue('--pi-radius-xl')).toBe('16px');
    });

    it('should update preset, density, primaryColor, radius, and batch updateTheme', () => {
        TestBed.configureTestingModule({
            providers: [providePiTheme({ defaultMode: 'light' })],
        });

        const svc = TestBed.inject(PiThemeService);
        const root = document.documentElement;

        // Preset switching: pixel suppresses inline radius overrides so 0px pixel tokens win
        svc.setRadius(12);
        expect(root.style.getPropertyValue('--pi-radius-md')).toBe('12px');

        svc.setPreset('pixel');
        expect(svc.preset()).toBe('pixel');
        expect(root.getAttribute('data-theme-preset')).toBe('pixel');
        expect(root.style.getPropertyValue('--pi-radius-md')).toBe('');

        svc.cyclePreset();
        expect(svc.preset()).toBe('modern');
        expect(root.getAttribute('data-theme-preset')).toBeNull();
        expect(root.style.getPropertyValue('--pi-radius-md')).toBe('12px');

        // Zero radius sets sharp 0px across all radius tokens
        svc.setRadius(0);
        expect(root.style.getPropertyValue('--pi-radius-sm')).toBe('0px');
        expect(root.style.getPropertyValue('--pi-radius-md')).toBe('0px');
        expect(root.style.getPropertyValue('--pi-radius-lg')).toBe('0px');
        expect(root.style.getPropertyValue('--pi-radius-xl')).toBe('0px');

        // Negative radius clamps to 0; NaN/null clears overrides
        svc.setRadius(-5);
        expect(svc.radius()).toBe(0);
        svc.setRadius(Number.NaN);
        expect(svc.radius()).toBeNull();
        expect(root.style.getPropertyValue('--pi-radius-md')).toBe('');

        // Density updates
        svc.setDensity('comfortable');
        expect(root.getAttribute('data-density')).toBe('comfortable');
        expect(root.style.getPropertyValue('--pi-control-lg')).toBe('44px');
        expect(root.style.getPropertyValue('--pi-input-height')).toBe('44px');

        svc.setDensity('default');
        expect(root.getAttribute('data-density')).toBeNull();
        expect(root.style.getPropertyValue('--pi-control-lg')).toBe('');

        // Batch updateTheme + mode toggle recomputes primary palette for dark mode
        svc.updateTheme({
            mode: 'dark',
            preset: 'modern',
            density: 'compact',
            primaryColor: '#059669',
            radius: 8,
        });
        expect(svc.isDark()).toBe(true);
        expect(root.getAttribute('data-theme')).toBe('dark');
        const darkPrimary = root.style.getPropertyValue('--pi-primary');
        expect(darkPrimary).toBeTruthy();
        expect(darkPrimary).not.toBe('#059669');

        svc.toggle();
        expect(svc.isDark()).toBe(false);
        expect(root.style.getPropertyValue('--pi-primary')).toBe('#059669');
    });

    it('should reset all custom runtime tokens via resetCustomTokens()', () => {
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

        const svc = TestBed.inject(PiThemeService);
        const root = document.documentElement;

        svc.resetCustomTokens();
        expect(svc.primaryColor()).toBeNull();
        expect(svc.radius()).toBeNull();
        expect(svc.density()).toBe('default');

        expect(root.getAttribute('data-density')).toBeNull();
        for (const key of [
            ...PI_DENSITY_OVERRIDE_KEYS,
            ...PI_PRIMARY_OVERRIDE_KEYS,
            ...PI_RADIUS_OVERRIDE_KEYS,
        ]) {
            expect(root.style.getPropertyValue(key)).toBe('');
        }
    });

    it('should guard localStorage errors gracefully without throwing', () => {
        vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
            throw new Error('SecurityError');
        });
        vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
            throw new Error('QuotaExceededError');
        });
        vi.spyOn(Storage.prototype, 'removeItem').mockImplementation(() => {
            throw new Error('SecurityError');
        });

        TestBed.configureTestingModule({
            providers: [providePiTheme({ preset: 'modern', density: 'default' })],
        });

        const svc = TestBed.inject(PiThemeService);
        expect(() => svc.setTheme('dark')).not.toThrow();
        expect(() => svc.setPreset('pixel')).not.toThrow();
        expect(() => svc.setDensity('comfortable')).not.toThrow();
        expect(() => svc.resetCustomTokens()).not.toThrow();
        expect(svc.isDark()).toBe(true);
        expect(svc.preset()).toBe('pixel');
        expect(svc.density()).toBe('default');
    });

    it('should apply initial tokens safely on SSR (PLATFORM_ID = server)', () => {
        TestBed.configureTestingModule({
            providers: [
                { provide: PLATFORM_ID, useValue: 'server' },
                providePiTheme({
                    defaultMode: 'dark',
                    preset: 'pixel',
                    density: 'comfortable',
                    primaryColor: '#7c3aed',
                    radius: 8,
                }),
            ],
        });

        const svc = TestBed.inject(PiThemeService);
        const root = document.documentElement;

        expect(svc.resolvedTheme()).toBe('dark');
        expect(root.getAttribute('data-theme')).toBe('dark');
        expect(root.getAttribute('data-theme-preset')).toBe('pixel');
        expect(root.getAttribute('data-density')).toBe('comfortable');
        expect(root.style.getPropertyValue('--pi-primary')).toBeTruthy();

        expect(() => svc.setTheme('light')).not.toThrow();
        expect(() => svc.setPreset('modern')).not.toThrow();
        expect(() => svc.setDensity('compact')).not.toThrow();
        expect(() => svc.resetCustomTokens()).not.toThrow();
    });

    it('should leave data-theme unset on SSR when defaultMode is system so CSS prefers-color-scheme resolves without flash', () => {
        TestBed.configureTestingModule({
            providers: [
                { provide: PLATFORM_ID, useValue: 'server' },
                providePiTheme({ defaultMode: 'system' }),
            ],
        });

        TestBed.inject(PiThemeService);
        const root = document.documentElement;

        expect(root.getAttribute('data-theme')).toBeNull();
        expect(root.style.colorScheme).toBe('');
    });

    it('should compute primary palette shades for hex and rgb colors in light and dark modes', () => {
        expect(parseHexColor('#fff')).toEqual({ r: 255, g: 255, b: 255 });
        expect(parseHexColor('#2563eb')).toEqual({ r: 37, g: 99, b: 235 });
        expect(parseHexColor('invalid')).toBeNull();

        const light = computePrimaryPaletteTokens('#2563eb', 'light');
        const dark = computePrimaryPaletteTokens('#2563eb', 'dark');
        const fromRgb = computePrimaryPaletteTokens('rgb(37, 99, 235)', 'light');

        expect(light?.['--pi-primary']).toBe('#2563eb');
        expect(fromRgb?.['--pi-primary']).toBe('#2563eb');
        expect(dark?.['--pi-primary']).toBeTruthy();
        expect(dark?.['--pi-primary']).not.toBe(light?.['--pi-primary']);
        expect(computePrimaryPaletteTokens('not-a-color', 'light')).toBeNull();
    });

    it('should generate default and custom pre-paint theme init scripts', () => {
        expect(PI_THEME_INIT_SCRIPT).toContain('<script>');
        expect(PI_THEME_INIT_SCRIPT).toContain('</script>');
        expect(PI_THEME_INIT_SCRIPT).toContain('"pi-theme"');
        expect(PI_THEME_INIT_SCRIPT).toContain('"pi-theme-preset"');
        expect(PI_THEME_INIT_SCRIPT).toContain('"pi-theme-density"');
        expect(PI_THEME_INIT_SCRIPT).toContain('data-pi-no-transition');
        expect(PI_THEME_INIT_SCRIPT).toContain('colorScheme');

        const customScript = getPiThemeInitScript({
            storageKey: 'my-theme',
            presetStorageKey: 'my-preset',
            densityStorageKey: 'my-density',
            defaultMode: 'dark',
            defaultPreset: 'pixel',
            defaultDensity: 'compact',
            nonce: 'abc123',
        });

        expect(customScript).toContain('nonce="abc123"');
        expect(customScript).toContain('"my-theme"');
        expect(customScript).toContain('"my-preset"');
        expect(customScript).toContain('"my-density"');

        // Execute the inner script and verify DOM attributes match
        localStorage.removeItem('my-theme');
        localStorage.removeItem('my-preset');
        localStorage.removeItem('my-density');
        const innerJs = customScript.replace(/^<script[^>]*>/, '').replace(/<\/script>$/, '');
        new Function(innerJs)();

        const root = document.documentElement;
        expect(root.getAttribute('data-theme')).toBe('dark');
        expect(root.style.colorScheme).toBe('dark');
        expect(root.getAttribute('data-theme-preset')).toBe('pixel');
        expect(root.getAttribute('data-density')).toBe('compact');
        expect(root.hasAttribute('data-pi-no-transition')).toBe(true);
    });

    it('should hydrate cleanly without redundant setAttribute when attributes match init script', () => {
        const root = document.documentElement;
        localStorage.setItem('pi-theme', 'dark');
        localStorage.setItem('pi-theme-preset', 'pixel');
        localStorage.setItem('pi-theme-density', 'compact');
        root.setAttribute('data-theme', 'dark');
        root.style.colorScheme = 'dark';
        root.setAttribute('data-theme-preset', 'pixel');
        root.setAttribute('data-density', 'compact');

        const setAttrSpy = vi.spyOn(root, 'setAttribute');

        TestBed.configureTestingModule({
            providers: [providePiTheme()],
        });

        const svc = TestBed.inject(PiThemeService);
        expect(svc.mode()).toBe('dark');
        expect(svc.resolvedTheme()).toBe('dark');
        expect(svc.preset()).toBe('pixel');
        expect(svc.density()).toBe('compact');
        expect(setAttrSpy).not.toHaveBeenCalled();
    });

    it('should escape </script> breakouts, HTML chars in nonce, and reject invalid defaults in getPiThemeInitScript', () => {
        const maliciousScript = getPiThemeInitScript({
            storageKey: 'x"</script><script>alert(1)</script>',
            nonce: 'n"><script>alert(2)</script>',
            defaultMode: 'invalid' as never,
            defaultPreset: 'pixel"</script>' as never,
            defaultDensity: 'compact' as never,
        });

        // Must only contain the single closing </script> at the very end
        expect(maliciousScript.match(/<\/script>/gi)?.length).toBe(1);
        expect(maliciousScript).toContain('\\u003c/script\\u003e');
        expect(maliciousScript).toContain('nonce="n&quot;&gt;&lt;script&gt;alert(2)&lt;/script&gt;"');
        expect(maliciousScript).toContain('m="system"');
        expect(maliciousScript).toContain('p="modern"');
        expect(maliciousScript).toContain('s="compact"');
    });
});
