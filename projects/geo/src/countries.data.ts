import { PiCountry } from './geo.types';

export const PI_COUNTRIES: readonly PiCountry[] = [
    { code: 'VN', nameEn: 'Vietnam', nameVi: 'Việt Nam', nationalityEn: 'Vietnamese', nationalityVi: 'Việt Nam', dialCode: '+84', flag: '🇻🇳' },
    { code: 'SG', nameEn: 'Singapore', nameVi: 'Singapore', nationalityEn: 'Singaporean', nationalityVi: 'Singapore', dialCode: '+65', flag: '🇸🇬' },
    { code: 'US', nameEn: 'United States', nameVi: 'Hoa Kỳ', nationalityEn: 'American', nationalityVi: 'Mỹ', dialCode: '+1', flag: '🇺🇸' },
    { code: 'GB', nameEn: 'United Kingdom', nameVi: 'Vương quốc Anh', nationalityEn: 'British', nationalityVi: 'Anh', dialCode: '+44', flag: '🇬🇧' },
    { code: 'JP', nameEn: 'Japan', nameVi: 'Nhật Bản', nationalityEn: 'Japanese', nationalityVi: 'Nhật Bản', dialCode: '+81', flag: '🇯🇵' },
    { code: 'KR', nameEn: 'South Korea', nameVi: 'Hàn Quốc', nationalityEn: 'South Korean', nationalityVi: 'Hàn Quốc', dialCode: '+82', flag: '🇰🇷' },
    { code: 'AU', nameEn: 'Australia', nameVi: 'Úc', nationalityEn: 'Australian', nationalityVi: 'Úc', dialCode: '+61', flag: '🇦🇺' },
    { code: 'CN', nameEn: 'China', nameVi: 'Trung Quốc', nationalityEn: 'Chinese', nationalityVi: 'Trung Quốc', dialCode: '+86', flag: '🇨🇳' },
    { code: 'TH', nameEn: 'Thailand', nameVi: 'Thái Lan', nationalityEn: 'Thai', nationalityVi: 'Thái Lan', dialCode: '+66', flag: '🇹🇭' },
    { code: 'MY', nameEn: 'Malaysia', nameVi: 'Malaysia', nationalityEn: 'Malaysian', nationalityVi: 'Malaysia', dialCode: '+60', flag: '🇲🇾' },
    { code: 'ID', nameEn: 'Indonesia', nameVi: 'Indonesia', nationalityEn: 'Indonesian', nationalityVi: 'Indonesia', dialCode: '+62', flag: '🇮🇩' },
    { code: 'PH', nameEn: 'Philippines', nameVi: 'Philippines', nationalityEn: 'Filipino', nationalityVi: 'Philippines', dialCode: '+63', flag: '🇵🇭' },
    { code: 'FR', nameEn: 'France', nameVi: 'Pháp', nationalityEn: 'French', nationalityVi: 'Pháp', dialCode: '+33', flag: '🇫🇷' },
    { code: 'DE', nameEn: 'Germany', nameVi: 'Đức', nationalityEn: 'German', nationalityVi: 'Đức', dialCode: '+49', flag: '🇩🇪' },
    { code: 'CA', nameEn: 'Canada', nameVi: 'Canada', nationalityEn: 'Canadian', nationalityVi: 'Canada', dialCode: '+1', flag: '🇨🇦' },
    { code: 'IN', nameEn: 'India', nameVi: 'Ấn Độ', nationalityEn: 'Indian', nationalityVi: 'Ấn Độ', dialCode: '+91', flag: '🇮🇳' },
    { code: 'TW', nameEn: 'Taiwan', nameVi: 'Đài Loan', nationalityEn: 'Taiwanese', nationalityVi: 'Đài Loan', dialCode: '+886', flag: '🇹🇼' },
    { code: 'HK', nameEn: 'Hong Kong', nameVi: 'Hồng Kông', nationalityEn: 'Hong Konger', nationalityVi: 'Hồng Kông', dialCode: '+852', flag: '🇭🇰' },
    { code: 'LA', nameEn: 'Laos', nameVi: 'Lào', nationalityEn: 'Laotian', nationalityVi: 'Lào', dialCode: '+856', flag: '🇱🇦' },
    { code: 'KH', nameEn: 'Cambodia', nameVi: 'Campuchia', nationalityEn: 'Cambodian', nationalityVi: 'Campuchia', dialCode: '+855', flag: '🇰🇭' },
    { code: 'MM', nameEn: 'Myanmar', nameVi: 'Myanmar', nationalityEn: 'Burmese', nationalityVi: 'Myanmar', dialCode: '+95', flag: '🇲🇲' },
    { code: 'BN', nameEn: 'Brunei', nameVi: 'Brunei', nationalityEn: 'Bruneian', nationalityVi: 'Brunei', dialCode: '+673', flag: '🇧🇳' },
    { code: 'NZ', nameEn: 'New Zealand', nameVi: 'New Zealand', nationalityEn: 'New Zealander', nationalityVi: 'New Zealand', dialCode: '+64', flag: '🇳🇿' },
    { code: 'IT', nameEn: 'Italy', nameVi: 'Ý', nationalityEn: 'Italian', nationalityVi: 'Ý', dialCode: '+39', flag: '🇮🇹' },
    { code: 'ES', nameEn: 'Spain', nameVi: 'Tây Ban Nha', nationalityEn: 'Spanish', nationalityVi: 'Tây Ban Nha', dialCode: '+34', flag: '🇪🇸' },
    { code: 'NL', nameEn: 'Netherlands', nameVi: 'Hà Lan', nationalityEn: 'Dutch', nationalityVi: 'Hà Lan', dialCode: '+31', flag: '🇳🇱' },
    { code: 'CH', nameEn: 'Switzerland', nameVi: 'Thụy Sĩ', nationalityEn: 'Swiss', nationalityVi: 'Thụy Sĩ', dialCode: '+41', flag: '🇨🇭' },
    { code: 'SE', nameEn: 'Sweden', nameVi: 'Thụy Điển', nationalityEn: 'Swedish', nationalityVi: 'Thụy Điển', dialCode: '+46', flag: '🇸🇪' },
    { code: 'NO', nameEn: 'Norway', nameVi: 'Na Uy', nationalityEn: 'Norwegian', nationalityVi: 'Na Uy', dialCode: '+47', flag: '🇳🇴' },
    { code: 'DK', nameEn: 'Denmark', nameVi: 'Đan Mạch', nationalityEn: 'Danish', nationalityVi: 'Đan Mạch', dialCode: '+45', flag: '🇩🇰' },
    { code: 'FI', nameEn: 'Finland', nameVi: 'Phần Lan', nationalityEn: 'Finnish', nationalityVi: 'Phần Lan', dialCode: '+358', flag: '🇫🇮' },
    { code: 'PL', nameEn: 'Poland', nameVi: 'Ba Lan', nationalityEn: 'Polish', nationalityVi: 'Ba Lan', dialCode: '+48', flag: '🇵🇱' },
    { code: 'PT', nameEn: 'Portugal', nameVi: 'Bồ Đào Nha', nationalityEn: 'Portuguese', nationalityVi: 'Bồ Đào Nha', dialCode: '+351', flag: '🇵🇹' },
    { code: 'BE', nameEn: 'Belgium', nameVi: 'Bỉ', nationalityEn: 'Belgian', nationalityVi: 'Bỉ', dialCode: '+32', flag: '🇧🇪' },
    { code: 'AT', nameEn: 'Austria', nameVi: 'Áo', nationalityEn: 'Austrian', nationalityVi: 'Áo', dialCode: '+43', flag: '🇦🇹' },
    { code: 'IE', nameEn: 'Ireland', nameVi: 'Ireland', nationalityEn: 'Irish', nationalityVi: 'Ireland', dialCode: '+353', flag: '🇮🇪' },
    { code: 'RU', nameEn: 'Russia', nameVi: 'Nga', nationalityEn: 'Russian', nationalityVi: 'Nga', dialCode: '+7', flag: '🇷🇺' },
    { code: 'BR', nameEn: 'Brazil', nameVi: 'Brazil', nationalityEn: 'Brazilian', nationalityVi: 'Brazil', dialCode: '+55', flag: '🇧🇷' },
    { code: 'MX', nameEn: 'Mexico', nameVi: 'Mexico', nationalityEn: 'Mexican', nationalityVi: 'Mexico', dialCode: '+52', flag: '🇲🇽' },
    { code: 'AR', nameEn: 'Argentina', nameVi: 'Argentina', nationalityEn: 'Argentine', nationalityVi: 'Argentina', dialCode: '+54', flag: '🇦🇷' },
    { code: 'AE', nameEn: 'United Arab Emirates', nameVi: 'Các Tiểu vương quốc Ả Rập Thống nhất', nationalityEn: 'Emirati', nationalityVi: 'UAE', dialCode: '+971', flag: '🇦🇪' },
    { code: 'SA', nameEn: 'Saudi Arabia', nameVi: 'Ả Rập Xê Út', nationalityEn: 'Saudi', nationalityVi: 'Ả Rập Xê Út', dialCode: '+966', flag: '🇸🇦' },
    { code: 'IL', nameEn: 'Israel', nameVi: 'Israel', nationalityEn: 'Israeli', nationalityVi: 'Israel', dialCode: '+972', flag: '🇮🇱' },
    { code: 'TR', nameEn: 'Turkey', nameVi: 'Thổ Nhĩ Kỳ', nationalityEn: 'Turkish', nationalityVi: 'Thổ Nhĩ Kỳ', dialCode: '+90', flag: '🇹🇷' },
    { code: 'ZA', nameEn: 'South Africa', nameVi: 'Nam Phi', nationalityEn: 'South African', nationalityVi: 'Nam Phi', dialCode: '+27', flag: '🇿🇦' },
    { code: 'EG', nameEn: 'Egypt', nameVi: 'Ai Cập', nationalityEn: 'Egyptian', nationalityVi: 'Ai Cập', dialCode: '+20', flag: '🇪🇬' },
    { code: 'NG', nameEn: 'Nigeria', nameVi: 'Nigeria', nationalityEn: 'Nigerian', nationalityVi: 'Nigeria', dialCode: '+234', flag: '🇳🇬' },
];

export function sortCountriesWithPreferred(
    countries: readonly PiCountry[],
    preferred: readonly string[],
): readonly PiCountry[] {
    if (!preferred.length) return countries;
    const upperPreferred = preferred.map((code) => code.toUpperCase());
    const preferredMap = new Map<string, number>();
    upperPreferred.forEach((code, idx) => preferredMap.set(code, idx));

    const top: PiCountry[] = [];
    const rest: PiCountry[] = [];
    for (const country of countries) {
        if (preferredMap.has(country.code.toUpperCase())) {
            top.push(country);
        } else {
            rest.push(country);
        }
    }
    top.sort(
        (a, b) =>
            (preferredMap.get(a.code.toUpperCase()) ?? 0) -
            (preferredMap.get(b.code.toUpperCase()) ?? 0),
    );
    return [...top, ...rest];
}

export function findCountryByCode(
    countries: readonly PiCountry[],
    code: string | null | undefined,
): PiCountry | undefined {
    if (!code) return undefined;
    const normalized = code.trim().toUpperCase();
    return countries.find((c) => c.code.toUpperCase() === normalized);
}
