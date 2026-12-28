import { PLATFORM_ID } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { PiQrComponent } from './qr';
import { buildQrSvgPath, encodeQrMatrix, selectQrMode } from './qr-encoder';
import { PI_QR_ERROR_LEVEL } from './qr.types';

describe('QR Encoder (qr-encoder.ts)', () => {
    it('should encode short numeric, alphanumeric, and byte strings deterministically', () => {
        expect(selectQrMode('1234567890')).toBe('numeric');
        expect(selectQrMode('HELLO WORLD 42')).toBe('alphanumeric');
        expect(selectQrMode('https://ng-pi.tfe.id.vn/pi-qr')).toBe('byte');

        const m1 = encodeQrMatrix('https://ng-pi.tfe.id.vn', 'M');
        const m2 = encodeQrMatrix('https://ng-pi.tfe.id.vn', 'M');
        expect(m1.size).toBe(m1.version * 4 + 17);
        expect(m1.modules).toEqual(m2.modules);
        expect(buildQrSvgPath(m1).length).toBeGreaterThan(0);
    });

    it('should scale across versions for long strings and all error correction levels L-H', () => {
        const longPayload = 'https://ng-pi.tfe.id.vn/components/qr?token=' + 'A1B2C3D4E5'.repeat(18);
        const levels: readonly PI_QR_ERROR_LEVEL[] = ['L', 'M', 'Q', 'H'];
        const versions = levels.map((lvl) => {
            const mat = encodeQrMatrix(longPayload, lvl);
            expect(mat.size).toBe(mat.version * 4 + 17);
            expect(mat.modules.length).toBe(mat.size);
            expect(mat.modules[0].length).toBe(mat.size);
            return mat.version;
        });

        expect(versions[3]).toBeGreaterThanOrEqual(versions[0]);
    });
});

describe('PiQrComponent', () => {
    it('should create and render SVG path modules', () => {
        const fixture = TestBed.createComponent(PiQrComponent);
        fixture.componentRef.setInput('value', 'https://ng-pi.tfe.id.vn');
        fixture.detectChanges();

        const svg = fixture.nativeElement.querySelector('svg.pi-qr-svg');
        const path = fixture.nativeElement.querySelector('svg.pi-qr-svg path');
        expect(svg).toBeTruthy();
        expect(path?.getAttribute('d')).toBeTruthy();
        expect(fixture.componentInstance.effectiveErrorLevel()).toBe('M');
    });

    it('should auto-upgrade effectiveErrorLevel to H when icon is provided', () => {
        const fixture = TestBed.createComponent(PiQrComponent);
        fixture.componentRef.setInput('value', 'https://ng-pi.tfe.id.vn');
        fixture.componentRef.setInput('errorLevel', 'L');
        fixture.componentRef.setInput('icon', 'sparkles');
        fixture.detectChanges();

        expect(fixture.componentInstance.effectiveErrorLevel()).toBe('H');
        expect(fixture.nativeElement.querySelector('.pi-qr-icon-badge')).toBeTruthy();
    });

    it('should render loading, scanned, and expired overlays and emit refresh on expired click', () => {
        const fixture = TestBed.createComponent(PiQrComponent);
        fixture.componentRef.setInput('value', 'https://ng-pi.tfe.id.vn');

        fixture.componentRef.setInput('status', 'loading');
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('pi-spin')).toBeTruthy();

        fixture.componentRef.setInput('status', 'scanned');
        fixture.detectChanges();
        expect(fixture.nativeElement.querySelector('.pi-qr-scanned-badge')).toBeTruthy();

        let refreshed = 0;
        fixture.componentInstance.refresh.subscribe(() => {
            refreshed += 1;
        });
        fixture.componentRef.setInput('status', 'expired');
        fixture.detectChanges();

        const btn = fixture.nativeElement.querySelector(
            '.pi-qr-overlay button'
        ) as HTMLButtonElement | null;
        expect(btn).toBeTruthy();
        btn?.click();
        expect(refreshed).toBe(1);
    });

    it('should render deterministically on SSR (PLATFORM_ID = server) and guard download()', () => {
        TestBed.configureTestingModule({
            providers: [{ provide: PLATFORM_ID, useValue: 'server' }],
        });

        const fixture = TestBed.createComponent(PiQrComponent);
        fixture.componentRef.setInput('value', 'https://ng-pi.tfe.id.vn/pi-qr');
        fixture.componentRef.setInput('icon', '/logo.svg');
        fixture.detectChanges();

        const svg = fixture.nativeElement.querySelector('svg.pi-qr-svg');
        const path = fixture.nativeElement.querySelector('svg.pi-qr-svg path');
        expect(svg).toBeTruthy();
        expect(path?.getAttribute('d')).toBeTruthy();
        expect(fixture.componentInstance.effectiveErrorLevel()).toBe('H');
        expect(fixture.componentInstance.matrix().version).toBe(4);
        expect(() => fixture.componentInstance.download('pi-qr', 'png')).not.toThrow();
        expect(() => fixture.componentInstance.download('pi-qr', 'svg')).not.toThrow();
    });
});
