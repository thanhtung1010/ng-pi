import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiPhoneInput } from './phone-input';

describe('PiPhoneInput', () => {
    let fixture: ComponentFixture<PiPhoneInput>;
    let component: PiPhoneInput;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiPhoneInput],
        }).compileComponents();

        fixture = TestBed.createComponent(PiPhoneInput);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
