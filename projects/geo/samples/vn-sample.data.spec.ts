import { PI_VN_MAPPING_SAMPLE, PI_VN_NEW_SAMPLE, PI_VN_OLD_SAMPLE } from './vn-sample.data';

describe('@ng-pi/geo/samples real dataset backing', () => {
    it('exports complete 34-province post-2025 dataset rather than 3-city stubs', () => {
        expect(PI_VN_NEW_SAMPLE.length).toBe(34);
        expect(PI_VN_OLD_SAMPLE.length).toBe(63);
        expect(PI_VN_MAPPING_SAMPLE.length).toBeGreaterThan(9000);
    });
});
