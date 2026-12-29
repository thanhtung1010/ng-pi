import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTranslateService } from '@ngx-translate/core';
import { DocsBlocksPageComponent } from './docs-blocks';

describe('DocsBlocksPageComponent', () => {
    let fixture: ComponentFixture<DocsBlocksPageComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [DocsBlocksPageComponent],
            providers: [provideTranslateService()],
        }).compileComponents();

        fixture = TestBed.createComponent(DocsBlocksPageComponent);
        fixture.detectChanges();
    });

    it('should create and render Auth, Admin CRUD, and Settings blocks', () => {
        expect(fixture.componentInstance).toBeTruthy();
        const text = fixture.nativeElement.textContent as string;
        expect(text).toContain('Copy-Paste Page Blocks');
        expect(text).toContain('Welcome to Acme Workspace');
        expect(text).toContain('Elena Vance');
        expect(text).toContain('Workspace Settings');
    });
});
