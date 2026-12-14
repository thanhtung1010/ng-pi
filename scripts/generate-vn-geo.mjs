import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(__dirname, '../projects/docs/public/geo');

const BASE_RAW_URL =
    'https://raw.githubusercontent.com/tranngocminhhieu/vietnamadminunits/main/data/processed';

const URLS = {
    new2025: `${BASE_RAW_URL}/2025_34-province-3221-ward_with_location.csv`,
    legacy63: `${BASE_RAW_URL}/legacy_63-province-10040-ward_with_location.csv`,
    mapping: `${BASE_RAW_URL}/convert_legacy_2025_with_location_and_default_ward.csv`,
};

function parseCsv(text) {
    const rows = [];
    let row = [];
    let field = '';
    let inQuotes = false;

    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (inQuotes) {
            if (ch === '"') {
                if (text[i + 1] === '"') {
                    field += '"';
                    i++;
                } else {
                    inQuotes = false;
                }
            } else {
                field += ch;
            }
        } else if (ch === '"') {
            inQuotes = true;
        } else if (ch === ',') {
            row.push(field);
            field = '';
        } else if (ch === '\n') {
            row.push(field);
            if (row.length > 1 || row[0] !== '') {
                rows.push(row);
            }
            row = [];
            field = '';
        } else if (ch !== '\r') {
            field += ch;
        }
    }

    if (field.length > 0 || row.length > 0) {
        row.push(field);
        rows.push(row);
    }

    const [header, ...body] = rows;
    return body.map((cols) => {
        const record = {};
        for (let i = 0; i < header.length; i++) {
            record[header[i]] = cols[i] ?? '';
        }
        return record;
    });
}

function normalizeCode(raw, padLen) {
    const cleaned = String(raw ?? '').trim().replace(/\.0+$/, '');
    if (!cleaned || cleaned.toLowerCase() === 'nan') return '';
    return /^\d+$/.test(cleaned) ? cleaned.padStart(padLen, '0') : cleaned;
}

function toAsciiName(input) {
    return String(input ?? '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/đ/g, 'd')
        .replace(/Đ/g, 'D')
        .trim();
}

async function fetchCsv(url) {
    const res = await fetch(url);
    if (!res.ok) {
        throw new Error(`Failed to fetch ${url}: ${res.status} ${res.statusText}`);
    }
    return parseCsv(await res.text());
}

function buildNewProvinces(rows) {
    const provMap = new Map();
    let wardCount = 0;

    for (const r of rows) {
        const provinceCode = normalizeCode(r.provinceCode, 2);
        const wardCode = normalizeCode(r.wardCode, 5);
        const provinceName = String(r.province ?? '').trim();
        const wardName = String(r.ward ?? '').trim();
        if (!provinceCode || !wardCode || !provinceName || !wardName) continue;

        let prov = provMap.get(provinceCode);
        if (!prov) {
            prov = {
                code: provinceCode,
                name: provinceName,
                nameEn: toAsciiName(r.provinceShort || provinceName),
                wards: [],
                _seenWards: new Set(),
            };
            provMap.set(provinceCode, prov);
        }

        if (!prov._seenWards.has(wardCode)) {
            prov._seenWards.add(wardCode);
            prov.wards.push({
                code: wardCode,
                name: wardName,
                nameEn: toAsciiName(r.wardShort || wardName),
                provinceCode,
            });
            wardCount++;
        }
    }

    const provinces = [...provMap.values()].map(({ _seenWards, ...p }) => p);
    return { provinces, wardCount };
}

function buildOldProvinces(rows) {
    const provMap = new Map();
    let districtCount = 0;
    let wardCount = 0;

    for (const r of rows) {
        const provinceCode = normalizeCode(r.provinceCode, 2);
        const districtCode = normalizeCode(r.districtCode, 3);
        const wardCode = normalizeCode(r.wardCode, 5);
        const provinceName = String(r.province ?? '').trim();
        const districtName = String(r.district ?? '').trim();
        const wardName = String(r.ward ?? '').trim();

        if (!provinceCode || !districtCode || !provinceName || !districtName) continue;

        let prov = provMap.get(provinceCode);
        if (!prov) {
            prov = {
                code: provinceCode,
                name: provinceName,
                districts: [],
                _distMap: new Map(),
            };
            provMap.set(provinceCode, prov);
        }

        let dist = prov._distMap.get(districtCode);
        if (!dist) {
            dist = {
                code: districtCode,
                name: districtName,
                wards: [],
                _seenWards: new Set(),
            };
            prov._distMap.set(districtCode, dist);
            prov.districts.push(dist);
            districtCount++;
        }

        if (wardCode && wardName && !dist._seenWards.has(wardCode)) {
            dist._seenWards.add(wardCode);
            dist.wards.push({
                code: wardCode,
                name: wardName,
            });
            wardCount++;
        }
    }

    const provinces = [...provMap.values()].map(({ _distMap, districts, ...p }) => ({
        ...p,
        districts: districts.map(({ _seenWards, ...d }) => d),
    }));

    return { provinces, districtCount, wardCount };
}

function buildMappings(rows) {
    const byOldKey = new Map();

    for (const r of rows) {
        const oldProvinceCode = normalizeCode(r.provinceCode, 2);
        const oldDistrictCode = normalizeCode(r.districtCode, 3);
        const oldWardCode = normalizeCode(r.wardCode, 5);
        const newProvinceCode = normalizeCode(r.newProvinceCode, 2);
        const newWardCode = normalizeCode(r.newWardCode, 5);

        if (!oldProvinceCode || !oldDistrictCode || !oldWardCode || !newProvinceCode || !newWardCode) {
            continue;
        }

        const key = `${oldProvinceCode}|${oldDistrictCode}|${oldWardCode}`;
        const isDefault = String(r.isDefaultNewWard ?? '').toLowerCase() === 'true';
        const isDivided = String(r.isDividedWard ?? '').toLowerCase() === 'true';
        const isMerged = String(r.isMergedWard ?? '').toLowerCase() === 'true';

        const existing = byOldKey.get(key);
        if (!existing || isDefault) {
            const entry = {
                oldProvinceCode,
                oldDistrictCode,
                oldWardCode,
                newProvinceCode,
                newWardCode,
            };
            if (isDivided) {
                entry.note = 'Divided across multiple new wards (default match shown).';
            } else if (isMerged) {
                entry.note = 'Merged into new 2-tier administrative unit.';
            }
            byOldKey.set(key, entry);
        }
    }

    return [...byOldKey.values()];
}

async function main() {
    console.log('Fetching Vietnam administrative datasets from GitHub...');
    const [newRows, oldRows, mappingRows] = await Promise.all([
        fetchCsv(URLS.new2025),
        fetchCsv(URLS.legacy63),
        fetchCsv(URLS.mapping),
    ]);

    const { provinces: vnNew, wardCount: newWardCount } = buildNewProvinces(newRows);
    const {
        provinces: vnOld,
        districtCount: oldDistrictCount,
        wardCount: oldWardCount,
    } = buildOldProvinces(oldRows);
    const vnMapping = buildMappings(mappingRows);

    await mkdir(OUT_DIR, { recursive: true });
    await Promise.all([
        writeFile(resolve(OUT_DIR, 'vn-new.json'), JSON.stringify(vnNew)),
        writeFile(resolve(OUT_DIR, 'vn-old.json'), JSON.stringify(vnOld)),
        writeFile(resolve(OUT_DIR, 'vn-mapping.json'), JSON.stringify(vnMapping)),
    ]);

    console.log(
        JSON.stringify(
            {
                vnNew: { provinces: vnNew.length, wards: newWardCount },
                vnOld: {
                    provinces: vnOld.length,
                    districts: oldDistrictCount,
                    wards: oldWardCount,
                },
                vnMapping: { records: vnMapping.length },
            },
            null,
            2,
        ),
    );
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
