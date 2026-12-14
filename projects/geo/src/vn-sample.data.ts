import { PiVnAddressMapping, PiVnOldProvince, PiVnProvince } from './geo.types';

export const PI_VN_NEW_SAMPLE: readonly PiVnProvince[] = [
    {
        code: '79',
        name: 'Thành phố Hồ Chí Minh',
        nameEn: 'Ho Chi Minh City',
        wards: [
            { code: '26734', name: 'Phường Sài Gòn', nameEn: 'Sai Gon Ward', provinceCode: '79' },
            { code: '26740', name: 'Phường Bến Thành', nameEn: 'Ben Thanh Ward', provinceCode: '79' },
            { code: '26746', name: 'Phường Tân Định', nameEn: 'Tan Dinh Ward', provinceCode: '79' },
            { code: '26833', name: 'Phường Xuân Hòa', nameEn: 'Xuan Hoa Ward', provinceCode: '79' },
            { code: '27001', name: 'Phường Thảo Điền', nameEn: 'Thao Dien Ward', provinceCode: '79' },
        ],
    },
    {
        code: '01',
        name: 'Thành phố Hà Nội',
        nameEn: 'Ha Noi',
        wards: [
            { code: '00001', name: 'Phường Ba Đình', nameEn: 'Ba Dinh Ward', provinceCode: '01' },
            { code: '00037', name: 'Phường Hoàn Kiếm', nameEn: 'Hoan Kiem Ward', provinceCode: '01' },
            { code: '00070', name: 'Phường Cửa Nam', nameEn: 'Cua Nam Ward', provinceCode: '01' },
            { code: '00166', name: 'Phường Cầu Giấy', nameEn: 'Cau Giay Ward', provinceCode: '01' },
        ],
    },
    {
        code: '48',
        name: 'Thành phố Đà Nẵng',
        nameEn: 'Da Nang',
        wards: [
            { code: '20194', name: 'Phường Hải Châu', nameEn: 'Hai Chau Ward', provinceCode: '48' },
            { code: '20224', name: 'Phường Sơn Trà', nameEn: 'Son Tra Ward', provinceCode: '48' },
            { code: '20254', name: 'Phường Ngũ Hành Sơn', nameEn: 'Ngu Hanh Son Ward', provinceCode: '48' },
        ],
    },
];

export const PI_VN_OLD_SAMPLE: readonly PiVnOldProvince[] = [
    {
        code: '79',
        name: 'Thành phố Hồ Chí Minh',
        districts: [
            {
                code: '760',
                name: 'Quận 1',
                wards: [
                    { code: '26734', name: 'Phường Bến Nghé' },
                    { code: '26740', name: 'Phường Bến Thành' },
                    { code: '26743', name: 'Phường Nguyễn Thái Bình' },
                    { code: '26746', name: 'Phường Tân Định' },
                ],
            },
            {
                code: '770',
                name: 'Quận 3',
                wards: [
                    { code: '27127', name: 'Phường Võ Thị Sáu' },
                    { code: '27130', name: 'Phường 04' },
                ],
            },
            {
                code: '769',
                name: 'Thành phố Thủ Đức',
                wards: [
                    { code: '27001', name: 'Phường Thảo Điền' },
                ],
            },
        ],
    },
    {
        code: '01',
        name: 'Thành phố Hà Nội',
        districts: [
            {
                code: '001',
                name: 'Quận Ba Đình',
                wards: [
                    { code: '00001', name: 'Phường Phúc Xá' },
                    { code: '00004', name: 'Phường Trúc Bạch' },
                ],
            },
            {
                code: '002',
                name: 'Quận Hoàn Kiếm',
                wards: [
                    { code: '00037', name: 'Phường Hàng Bạc' },
                    { code: '00070', name: 'Phường Cửa Nam' },
                ],
            },
        ],
    },
    {
        code: '48',
        name: 'Thành phố Đà Nẵng',
        districts: [
            {
                code: '492',
                name: 'Quận Hải Châu',
                wards: [
                    { code: '20194', name: 'Phường Thạch Thang' },
                ],
            },
        ],
    },
];

export const PI_VN_MAPPING_SAMPLE: readonly PiVnAddressMapping[] = [
    {
        oldProvinceCode: '79',
        oldDistrictCode: '760',
        oldWardCode: '26734',
        newProvinceCode: '79',
        newWardCode: '26734',
        note: 'Merged into Phường Sài Gòn (2-tier administrative reform)',
    },
    {
        oldProvinceCode: '79',
        oldDistrictCode: '760',
        oldWardCode: '26740',
        newProvinceCode: '79',
        newWardCode: '26740',
    },
    {
        oldProvinceCode: '79',
        oldDistrictCode: '760',
        oldWardCode: '26743',
        newProvinceCode: '79',
        newWardCode: '26740',
        note: 'Merged into Phường Bến Thành',
    },
    {
        oldProvinceCode: '79',
        oldDistrictCode: '760',
        oldWardCode: '26746',
        newProvinceCode: '79',
        newWardCode: '26746',
    },
    {
        oldProvinceCode: '79',
        oldDistrictCode: '770',
        oldWardCode: '27127',
        newProvinceCode: '79',
        newWardCode: '26833',
        note: 'Merged into Phường Xuân Hòa',
    },
    {
        oldProvinceCode: '79',
        oldDistrictCode: '769',
        oldWardCode: '27001',
        newProvinceCode: '79',
        newWardCode: '27001',
    },
    {
        oldProvinceCode: '01',
        oldDistrictCode: '001',
        oldWardCode: '00001',
        newProvinceCode: '01',
        newWardCode: '00001',
        note: 'Merged into Phường Ba Đình',
    },
    {
        oldProvinceCode: '01',
        oldDistrictCode: '002',
        oldWardCode: '00037',
        newProvinceCode: '01',
        newWardCode: '00037',
        note: 'Merged into Phường Hoàn Kiếm',
    },
    {
        oldProvinceCode: '01',
        oldDistrictCode: '002',
        oldWardCode: '00070',
        newProvinceCode: '01',
        newWardCode: '00070',
    },
    {
        oldProvinceCode: '48',
        oldDistrictCode: '492',
        oldWardCode: '20194',
        newProvinceCode: '48',
        newWardCode: '20194',
        note: 'Merged into Phường Hải Châu',
    },
];
