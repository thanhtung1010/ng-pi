import { provideRouter } from '@angular/router';
import { TestBed } from '@angular/core/testing';
import { NotFoundPageComponent } from './not-found';

describe('NotFoundPageComponent', () => {
    it('should create', async () => {
        await TestBed.configureTestingModule({
            imports: [NotFoundPageComponent],
            providers: [provideRouter([])],
        }).compileComponents();

        const fixture = TestBed.createComponent(NotFoundPageComponent);
        expect(fixture.componentInstance).toBeTruthy();
    });
});
