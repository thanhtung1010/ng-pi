import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ThemeStudioPageComponent } from './theme-studio';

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
});
