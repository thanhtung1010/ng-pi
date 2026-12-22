export interface IPiCalcResult {
    readonly value: string;
    readonly durationMs: number;
}

export interface IPiSearchMatch {
    readonly found: boolean;
    readonly query: string;
    /** 1-based position in the fractional digits (after "3."), or -1 when not found. */
    readonly position: number;
    /** 0-based start index in the raw full value string (including "3."), or -1 when not found. */
    readonly rawStart: number;
    /** 0-based exclusive end index in the raw full value string, or -1 when not found. */
    readonly rawEnd: number;
}

export interface IPiDisplaySegments {
    readonly before: string;
    readonly match: string;
    readonly after: string;
}

export interface IPiCalculatorPresetItem {
    readonly value: number;
    readonly label: string;
    readonly active: boolean;
}
