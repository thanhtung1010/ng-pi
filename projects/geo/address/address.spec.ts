import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PiAddress } from './address';

describe('PiAddress', () => {
    let fixture: ComponentFixture<PiAddress>;
    let component: PiAddress;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [PiAddress],
        }).compileComponents();

        fixture = TestBed.createComponent(PiAddress);
        component = fixture.componentInstance;
        fixture.detectChanges();
    });

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
