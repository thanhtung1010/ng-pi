import { IPiQrMatrix, PI_QR_ERROR_LEVEL, PI_QR_MODE } from './qr.types';

const ALPHANUMERIC_CHARSET = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:';

const ECL_INDEX: Readonly<Record<PI_QR_ERROR_LEVEL, number>> = {
    L: 0,
    M: 1,
    Q: 2,
    H: 3,
};

// Format bits for Error Correction Levels (ISO/IEC 18004 Table 12)
const ECL_FORMAT_BITS: Readonly<Record<PI_QR_ERROR_LEVEL, number>> = {
    L: 1, // 01
    M: 0, // 00
    Q: 3, // 11
    H: 2, // 10
};

// Error correction codewords per block for versions 1..40 (index 0 unused)
const ECC_CODEWORDS_PER_BLOCK: readonly (readonly number[])[] = [
    // L
    [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    // M
    [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
    // Q
    [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    // H
    [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
];

// Number of error correction blocks for versions 1..40 (index 0 unused)
const NUM_ERROR_CORRECTION_BLOCKS: readonly (readonly number[])[] = [
    // L
    [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
    // M
    [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
    // Q
    [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
    // H
    [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
];

const PENALTY_N1 = 3;
const PENALTY_N2 = 3;
const PENALTY_N3 = 40;
const PENALTY_N4 = 10;

class BitBuffer {
    private readonly _bits: number[] = [];

    get length(): number {
        return this._bits.length;
    }

    appendBits(val: number, len: number): void {
        for (let i = len - 1; i >= 0; i--) {
            this._bits.push((val >>> i) & 1);
        }
    }

    toBytes(): Uint8Array {
        const out = new Uint8Array(Math.ceil(this._bits.length / 8));
        for (let i = 0; i < this._bits.length; i++) {
            out[i >>> 3] = (out[i >>> 3] << 1) | this._bits[i];
        }
        return out;
    }
}

function encodeUtf8(text: string): Uint8Array {
    if (typeof TextEncoder !== 'undefined') {
        return new TextEncoder().encode(text);
    }
    const bytes: number[] = [];
    for (let i = 0; i < text.length; i++) {
        let code = text.charCodeAt(i);
        if (code >= 0xd800 && code <= 0xdbff && i + 1 < text.length) {
            const next = text.charCodeAt(i + 1);
            if (next >= 0xdc00 && next <= 0xdfff) {
                code = 0x10000 + ((code - 0xd800) << 10) + (next - 0xdc00);
                i++;
            }
        }
        if (code < 0x80) {
            bytes.push(code);
        } else if (code < 0x800) {
            bytes.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
        } else if (code < 0x10000) {
            bytes.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
        } else {
            bytes.push(
                0xf0 | (code >> 18),
                0x80 | ((code >> 12) & 0x3f),
                0x80 | ((code >> 6) & 0x3f),
                0x80 | (code & 0x3f)
            );
        }
    }
    return Uint8Array.from(bytes);
}

export function selectQrMode(text: string): PI_QR_MODE {
    if (text.length === 0) return 'byte';
    if (/^[0-9]+$/.test(text)) return 'numeric';
    for (let i = 0; i < text.length; i++) {
        if (ALPHANUMERIC_CHARSET.indexOf(text[i]) === -1) {
            return 'byte';
        }
    }
    return 'alphanumeric';
}

function getCharCountBits(mode: PI_QR_MODE, version: number): number {
    const tier = version <= 9 ? 0 : version <= 26 ? 1 : 2;
    switch (mode) {
        case 'numeric':
            return [10, 12, 14][tier];
        case 'alphanumeric':
            return [9, 11, 13][tier];
        case 'byte':
            return [8, 16, 16][tier];
    }
}

function getPayloadBitLength(text: string, mode: PI_QR_MODE, utf8Length: number): number {
    if (mode === 'numeric') {
        const len = text.length;
        const full = Math.floor(len / 3) * 10;
        const rem = len % 3;
        return full + (rem === 2 ? 7 : rem === 1 ? 4 : 0);
    }
    if (mode === 'alphanumeric') {
        const len = text.length;
        return Math.floor(len / 2) * 11 + (len % 2 === 1 ? 6 : 0);
    }
    return utf8Length * 8;
}

function getNumRawDataModules(version: number): number {
    let result = (16 * version + 128) * version + 64;
    if (version >= 2) {
        const numAlign = Math.floor(version / 7) + 2;
        result -= (25 * numAlign - 10) * numAlign - 55;
        if (version >= 7) {
            result -= 36;
        }
    }
    return result;
}

function getNumDataCodewords(version: number, ecl: PI_QR_ERROR_LEVEL): number {
    const eclIdx = ECL_INDEX[ecl];
    return (
        Math.floor(getNumRawDataModules(version) / 8) -
        ECC_CODEWORDS_PER_BLOCK[eclIdx][version] * NUM_ERROR_CORRECTION_BLOCKS[eclIdx][version]
    );
}

function selectVersion(
    text: string,
    mode: PI_QR_MODE,
    utf8Length: number,
    ecl: PI_QR_ERROR_LEVEL
): number {
    const payloadBits = getPayloadBitLength(text, mode, utf8Length);
    for (let v = 1; v <= 40; v++) {
        const capacityBits = getNumDataCodewords(v, ecl) * 8;
        const totalBits = 4 + getCharCountBits(mode, v) + payloadBits;
        if (totalBits <= capacityBits) {
            return v;
        }
    }
    throw new RangeError(
        `QR payload exceeds maximum capacity for Version 40 at error correction level ${ecl}.`
    );
}

function encodeDataCodewords(
    text: string,
    mode: PI_QR_MODE,
    utf8Bytes: Uint8Array,
    version: number,
    ecl: PI_QR_ERROR_LEVEL
): Uint8Array {
    const bb = new BitBuffer();
    const modeIndicator = mode === 'numeric' ? 0x1 : mode === 'alphanumeric' ? 0x2 : 0x4;
    const countBits = getCharCountBits(mode, version);

    bb.appendBits(modeIndicator, 4);
    if (mode === 'numeric') {
        bb.appendBits(text.length, countBits);
        for (let i = 0; i < text.length; i += 3) {
            const chunk = text.slice(i, i + 3);
            const bitLen = chunk.length === 3 ? 10 : chunk.length === 2 ? 7 : 4;
            bb.appendBits(Number.parseInt(chunk, 10), bitLen);
        }
    } else if (mode === 'alphanumeric') {
        bb.appendBits(text.length, countBits);
        for (let i = 0; i < text.length; i += 2) {
            const c1 = ALPHANUMERIC_CHARSET.indexOf(text[i]);
            if (i + 1 < text.length) {
                const c2 = ALPHANUMERIC_CHARSET.indexOf(text[i + 1]);
                bb.appendBits(c1 * 45 + c2, 11);
            } else {
                bb.appendBits(c1, 6);
            }
        }
    } else {
        bb.appendBits(utf8Bytes.length, countBits);
        for (let i = 0; i < utf8Bytes.length; i++) {
            bb.appendBits(utf8Bytes[i], 8);
        }
    }

    const dataCapacityBits = getNumDataCodewords(version, ecl) * 8;
    // Terminator (up to 4 zero bits)
    bb.appendBits(0, Math.min(4, dataCapacityBits - bb.length));
    // Pad to byte boundary
    bb.appendBits(0, (8 - (bb.length % 8)) % 8);
    // Alternating pad bytes 0xEC, 0x11
    for (let padByte = 0xec; bb.length < dataCapacityBits; padByte ^= 0xec ^ 0x11) {
        bb.appendBits(padByte, 8);
    }

    return bb.toBytes();
}

// GF(256) multiplication modulo primitive polynomial x^8 + x^4 + x^3 + x^2 + 1 (0x11D)
function reedSolomonMultiply(x: number, y: number): number {
    let z = 0;
    for (let i = 7; i >= 0; i--) {
        z = (z << 1) ^ ((z >>> 7) * 0x11d);
        z ^= ((y >>> i) & 1) * x;
    }
    return z;
}

function reedSolomonComputeDivisor(degree: number): Uint8Array {
    const result = new Uint8Array(degree);
    result[degree - 1] = 1;
    let root = 1;
    for (let i = 0; i < degree; i++) {
        for (let j = 0; j < result.length; j++) {
            result[j] = reedSolomonMultiply(result[j], root);
            if (j + 1 < result.length) {
                result[j] ^= result[j + 1];
            }
        }
        root = reedSolomonMultiply(root, 0x02);
    }
    return result;
}

function reedSolomonComputeRemainder(data: Uint8Array, divisor: Uint8Array): Uint8Array {
    const result = new Uint8Array(divisor.length);
    for (let i = 0; i < data.length; i++) {
        const factor = data[i] ^ result[0];
        result.copyWithin(0, 1);
        result[result.length - 1] = 0;
        for (let j = 0; j < divisor.length; j++) {
            result[j] ^= reedSolomonMultiply(divisor[j], factor);
        }
    }
    return result;
}

function addEccAndInterleave(
    data: Uint8Array,
    version: number,
    ecl: PI_QR_ERROR_LEVEL
): Uint8Array {
    const eclIdx = ECL_INDEX[ecl];
    const numBlocks = NUM_ERROR_CORRECTION_BLOCKS[eclIdx][version];
    const blockEccLen = ECC_CODEWORDS_PER_BLOCK[eclIdx][version];
    const rawCodewords = Math.floor(getNumRawDataModules(version) / 8);
    const numShortBlocks = numBlocks - (rawCodewords % numBlocks);
    const shortBlockLen = Math.floor(rawCodewords / numBlocks);

    const blocks: Uint8Array[] = [];
    const rsDiv = reedSolomonComputeDivisor(blockEccLen);

    let offset = 0;
    for (let i = 0; i < numBlocks; i++) {
        const dataLen = shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1);
        const dat = data.subarray(offset, offset + dataLen);
        offset += dataLen;
        const ecc = reedSolomonComputeRemainder(dat, rsDiv);
        const fullBlock = new Uint8Array(shortBlockLen + 1);
        fullBlock.set(dat, 0);
        if (i < numShortBlocks) {
            fullBlock[dataLen] = 0;
        }
        fullBlock.set(ecc, shortBlockLen - blockEccLen + 1);
        blocks.push(fullBlock);
    }

    const result = new Uint8Array(rawCodewords);
    let outIdx = 0;
    for (let i = 0; i < blocks[0].length; i++) {
        for (let j = 0; j < blocks.length; j++) {
            if (i !== shortBlockLen - blockEccLen || j >= numShortBlocks) {
                result[outIdx++] = blocks[j][i];
            }
        }
    }
    return result;
}

function getAlignmentPatternPositions(version: number): readonly number[] {
    if (version === 1) return [];
    const numAlign = Math.floor(version / 7) + 2;
    const step =
        version === 32
            ? 26
            : Math.ceil((version * 4 + 4) / (numAlign * 2 - 2)) * 2;
    const result: number[] = [6];
    const size = version * 4 + 17;
    for (let pos = size - 7; result.length < numAlign; pos -= step) {
        result.splice(1, 0, pos);
    }
    return result;
}

function setFunctionModule(
    modules: boolean[][],
    isFunction: boolean[][],
    x: number,
    y: number,
    isDark: boolean
): void {
    modules[y][x] = isDark;
    isFunction[y][x] = true;
}

function drawFinderPattern(
    modules: boolean[][],
    isFunction: boolean[][],
    cx: number,
    cy: number,
    size: number
): void {
    for (let dy = -4; dy <= 4; dy++) {
        for (let dx = -4; dx <= 4; dx++) {
            const dist = Math.max(Math.abs(dx), Math.abs(dy));
            const xx = cx + dx;
            const yy = cy + dy;
            if (xx >= 0 && xx < size && yy >= 0 && yy < size) {
                setFunctionModule(modules, isFunction, xx, yy, dist !== 2 && dist !== 4);
            }
        }
    }
}

function drawAlignmentPattern(
    modules: boolean[][],
    isFunction: boolean[][],
    cx: number,
    cy: number
): void {
    for (let dy = -2; dy <= 2; dy++) {
        for (let dx = -2; dx <= 2; dx++) {
            setFunctionModule(
                modules,
                isFunction,
                cx + dx,
                cy + dy,
                Math.max(Math.abs(dx), Math.abs(dy)) !== 1
            );
        }
    }
}

function drawFormatBits(
    modules: boolean[][],
    isFunction: boolean[][],
    ecl: PI_QR_ERROR_LEVEL,
    mask: number,
    size: number
): void {
    const data = (ECL_FORMAT_BITS[ecl] << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++) {
        rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    }
    const bits = ((data << 10) | rem) ^ 0x5412;

    // First copy (around top-left finder)
    for (let i = 0; i <= 5; i++) {
        setFunctionModule(modules, isFunction, 8, i, ((bits >>> i) & 1) !== 0);
    }
    setFunctionModule(modules, isFunction, 8, 7, ((bits >>> 6) & 1) !== 0);
    setFunctionModule(modules, isFunction, 8, 8, ((bits >>> 7) & 1) !== 0);
    setFunctionModule(modules, isFunction, 7, 8, ((bits >>> 8) & 1) !== 0);
    for (let i = 9; i < 15; i++) {
        setFunctionModule(modules, isFunction, 14 - i, 8, ((bits >>> i) & 1) !== 0);
    }

    // Second copy (bottom-left and top-right)
    for (let i = 0; i < 8; i++) {
        setFunctionModule(modules, isFunction, size - 1 - i, 8, ((bits >>> i) & 1) !== 0);
    }
    for (let i = 8; i < 15; i++) {
        setFunctionModule(modules, isFunction, 8, size - 15 + i, ((bits >>> i) & 1) !== 0);
    }
    // Always-dark module
    setFunctionModule(modules, isFunction, 8, size - 8, true);
}

function drawVersionBits(
    modules: boolean[][],
    isFunction: boolean[][],
    version: number,
    size: number
): void {
    if (version < 7) return;
    let rem = version;
    for (let i = 0; i < 12; i++) {
        rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
    }
    const bits = (version << 12) | rem;

    for (let i = 0; i < 18; i++) {
        const bit = ((bits >>> i) & 1) !== 0;
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        setFunctionModule(modules, isFunction, a, b, bit);
        setFunctionModule(modules, isFunction, b, a, bit);
    }
}

function drawFunctionPatterns(
    modules: boolean[][],
    isFunction: boolean[][],
    version: number,
    ecl: PI_QR_ERROR_LEVEL,
    size: number
): void {
    // Timing patterns
    for (let i = 0; i < size; i++) {
        setFunctionModule(modules, isFunction, 6, i, i % 2 === 0);
        setFunctionModule(modules, isFunction, i, 6, i % 2 === 0);
    }

    // 3 finder patterns
    drawFinderPattern(modules, isFunction, 3, 3, size);
    drawFinderPattern(modules, isFunction, size - 4, 3, size);
    drawFinderPattern(modules, isFunction, 3, size - 4, size);

    // Alignment patterns
    const alignPos = getAlignmentPatternPositions(version);
    const numAlign = alignPos.length;
    for (let i = 0; i < numAlign; i++) {
        for (let j = 0; j < numAlign; j++) {
            if (
                !(
                    (i === 0 && j === 0) ||
                    (i === 0 && j === numAlign - 1) ||
                    (i === numAlign - 1 && j === 0)
                )
            ) {
                drawAlignmentPattern(modules, isFunction, alignPos[i], alignPos[j]);
            }
        }
    }

    // Reserve format & version bits
    drawFormatBits(modules, isFunction, ecl, 0, size);
    drawVersionBits(modules, isFunction, version, size);
}

function drawCodewords(
    modules: boolean[][],
    isFunction: boolean[][],
    codewords: Uint8Array,
    size: number
): void {
    let bitIdx = 0;
    const totalBits = codewords.length * 8;

    for (let right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5;
        for (let vert = 0; vert < size; vert++) {
            for (let j = 0; j < 2; j++) {
                const x = right - j;
                const upward = ((right + 1) & 2) === 0;
                const y = upward ? size - 1 - vert : vert;
                if (!isFunction[y][x] && bitIdx < totalBits) {
                    const bit = ((codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1) !== 0;
                    modules[y][x] = bit;
                    bitIdx++;
                }
            }
        }
    }
}

function applyMask(
    modules: boolean[][],
    isFunction: boolean[][],
    mask: number,
    size: number
): void {
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            if (isFunction[y][x]) continue;
            let invert = false;
            switch (mask) {
                case 0:
                    invert = (x + y) % 2 === 0;
                    break;
                case 1:
                    invert = y % 2 === 0;
                    break;
                case 2:
                    invert = x % 3 === 0;
                    break;
                case 3:
                    invert = (x + y) % 3 === 0;
                    break;
                case 4:
                    invert = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
                    break;
                case 5:
                    invert = ((x * y) % 2) + ((x * y) % 3) === 0;
                    break;
                case 6:
                    invert = (((x * y) % 2) + ((x * y) % 3)) % 2 === 0;
                    break;
                case 7:
                    invert = (((x + y) % 2) + ((x * y) % 3)) % 2 === 0;
                    break;
            }
            if (invert) {
                modules[y][x] = !modules[y][x];
            }
        }
    }
}

function finderPenaltyCountPatterns(runHistory: readonly number[]): number {
    const n = runHistory[1];
    const core =
        n > 0 &&
        runHistory[2] === n &&
        runHistory[3] === n * 3 &&
        runHistory[4] === n &&
        runHistory[5] === n;
    return (
        (core && runHistory[0] >= n * 4 && runHistory[6] >= n ? 1 : 0) +
        (core && runHistory[6] >= n * 4 && runHistory[0] >= n ? 1 : 0)
    );
}

function finderPenaltyAddHistory(
    currentRunLength: number,
    runHistory: number[],
    size: number
): void {
    let len = currentRunLength;
    if (runHistory[0] === 0) {
        len += size;
    }
    runHistory.pop();
    runHistory.unshift(len);
}

function finderPenaltyTerminateAndCount(
    currentRunColor: boolean,
    currentRunLength: number,
    runHistory: number[],
    size: number
): number {
    let len = currentRunLength;
    if (currentRunColor) {
        finderPenaltyAddHistory(len, runHistory, size);
        len = 0;
    }
    len += size;
    finderPenaltyAddHistory(len, runHistory, size);
    return finderPenaltyCountPatterns(runHistory);
}

function computePenaltyScore(modules: boolean[][], size: number): number {
    let result = 0;

    // N1 & N3: horizontal runs
    for (let y = 0; y < size; y++) {
        let runColor = false;
        let runX = 0;
        const runHistory = [0, 0, 0, 0, 0, 0, 0];
        for (let x = 0; x < size; x++) {
            if (modules[y][x] === runColor) {
                runX++;
                if (runX === 5) result += PENALTY_N1;
                else if (runX > 5) result++;
            } else {
                finderPenaltyAddHistory(runX, runHistory, size);
                if (!runColor) {
                    result += finderPenaltyCountPatterns(runHistory) * PENALTY_N3;
                }
                runColor = modules[y][x];
                runX = 1;
            }
        }
        result += finderPenaltyTerminateAndCount(runColor, runX, runHistory, size) * PENALTY_N3;
    }

    // N1 & N3: vertical runs
    for (let x = 0; x < size; x++) {
        let runColor = false;
        let runY = 0;
        const runHistory = [0, 0, 0, 0, 0, 0, 0];
        for (let y = 0; y < size; y++) {
            if (modules[y][x] === runColor) {
                runY++;
                if (runY === 5) result += PENALTY_N1;
                else if (runY > 5) result++;
            } else {
                finderPenaltyAddHistory(runY, runHistory, size);
                if (!runColor) {
                    result += finderPenaltyCountPatterns(runHistory) * PENALTY_N3;
                }
                runColor = modules[y][x];
                runY = 1;
            }
        }
        result += finderPenaltyTerminateAndCount(runColor, runY, runHistory, size) * PENALTY_N3;
    }

    // N2: 2x2 blocks of same color
    for (let y = 0; y < size - 1; y++) {
        for (let x = 0; x < size - 1; x++) {
            const c = modules[y][x];
            if (c === modules[y][x + 1] && c === modules[y + 1][x] && c === modules[y + 1][x + 1]) {
                result += PENALTY_N2;
            }
        }
    }

    // N4: balance of dark and light modules
    let dark = 0;
    for (let y = 0; y < size; y++) {
        for (let x = 0; x < size; x++) {
            if (modules[y][x]) dark++;
        }
    }
    const total = size * size;
    const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
    result += Math.max(0, k) * PENALTY_N4;

    return result;
}

/**
 * Generates a deterministic ISO/IEC 18004 QR Code matrix (Versions 1–40).
 * SSR-safe and zero-dependency: produces identical matrices on Node SSR and browser.
 */
export function encodeQrMatrix(
    value: string,
    errorLevel: PI_QR_ERROR_LEVEL = 'M'
): IPiQrMatrix {
    const text = value ?? '';
    const mode = selectQrMode(text);
    const utf8Bytes = mode === 'byte' ? encodeUtf8(text) : new Uint8Array(0);
    const version = selectVersion(text, mode, utf8Bytes.length, errorLevel);
    const size = version * 4 + 17;

    const dataCodewords = encodeDataCodewords(text, mode, utf8Bytes, version, errorLevel);
    const allCodewords = addEccAndInterleave(dataCodewords, version, errorLevel);

    const modules: boolean[][] = Array.from({ length: size }, () =>
        Array.from({ length: size }, () => false)
    );
    const isFunction: boolean[][] = Array.from({ length: size }, () =>
        Array.from({ length: size }, () => false)
    );

    drawFunctionPatterns(modules, isFunction, version, errorLevel, size);
    drawCodewords(modules, isFunction, allCodewords, size);

    // Evaluate all 8 mask patterns and choose lowest penalty score
    let bestMask = 0;
    let lowestPenalty = Number.POSITIVE_INFINITY;
    for (let mask = 0; mask < 8; mask++) {
        applyMask(modules, isFunction, mask, size);
        drawFormatBits(modules, isFunction, errorLevel, mask, size);
        const penalty = computePenaltyScore(modules, size);
        if (penalty < lowestPenalty) {
            bestMask = mask;
            lowestPenalty = penalty;
        }
        // Undo mask (XOR is self-inverse)
        applyMask(modules, isFunction, mask, size);
    }

    applyMask(modules, isFunction, bestMask, size);
    drawFormatBits(modules, isFunction, errorLevel, bestMask, size);

    return {
        version,
        errorLevel,
        mask: bestMask,
        mode,
        size,
        modules,
    };
}

/**
 * Builds a single compact SVG path string by merging horizontally contiguous dark modules.
 */
export function buildQrSvgPath(matrix: IPiQrMatrix, quietZone = 2): string {
    const { size, modules } = matrix;
    const parts: string[] = [];

    for (let y = 0; y < size; y++) {
        const row = modules[y];
        let x = 0;
        while (x < size) {
            if (!row[x]) {
                x++;
                continue;
            }
            const startX = x;
            while (x < size && row[x]) {
                x++;
            }
            const runWidth = x - startX;
            parts.push(`M${startX + quietZone},${y + quietZone}h${runWidth}v1h-${runWidth}z`);
        }
    }

    return parts.join('');
}
