import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiVnAddressConverter } from './vn-address-converter';

describe('PiVnAddressConverter', () => {
    let fixture: ComponentFixture<PiVnAddressConverter>;
    let component: PiVnAddressConverter;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiVnAddressConverter],
        }).compileComponents();

        fixture = TestBed.createComponent(PiVnAddressConverter);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
