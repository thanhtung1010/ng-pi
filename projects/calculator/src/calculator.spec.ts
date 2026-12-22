import { TestBed } from '@angular/core/testing';
import { PiCalculator } from './calculator';
import { computePiSync, sanitizePiDecimals, searchPiFractionalDigits } from './calculator.util';

describe('PiCalculator', () => {
    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiCalculator],
        }).compileComponents();
    });

    it('should create', () => {
        const fixture = TestBed.createComponent(PiCalculator);
        fixture.detectChanges();
        expect(fixture.componentInstance).toBeTruthy();
    });

    it('should compute accurate Pi digits synchronously', () => {
        expect(computePiSync(0).value).toBe('3');
        expect(computePiSync(10).value).toBe('3.1415926535');
    });

    it('should clamp decimals within valid bounds', () => {
        expect(sanitizePiDecimals(-5)).toBe(0);
        expect(sanitizePiDecimals(200_000)).toBe(100_000);
        expect(sanitizePiDecimals(null)).toBe(0);
    });

    it('should find fractional digit sequences', () => {
        const match = searchPiFractionalDigits('3.1415926535', '9265');
        expect(match.found).toBe(true);
        expect(match.position).toBe(5);
    });
});
