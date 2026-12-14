import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiCountrySelect } from './country-select';

describe('PiCountrySelect', () => {
    let fixture: ComponentFixture<PiCountrySelect>;
    let component: PiCountrySelect;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiCountrySelect],
        }).compileComponents();

        fixture = TestBed.createComponent(PiCountrySelect);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
