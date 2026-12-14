import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiNationalitySelect } from './nationality-select';

describe('PiNationalitySelect', () => {
    let fixture: ComponentFixture<PiNationalitySelect>;
    let component: PiNationalitySelect;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiNationalitySelect],
        }).compileComponents();

        fixture = TestBed.createComponent(PiNationalitySelect);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
