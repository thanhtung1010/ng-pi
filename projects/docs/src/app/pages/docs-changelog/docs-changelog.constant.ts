export const CHANGELOG_BADGE_TYPE = {
    FEAT: 'feat',
    FIX: 'fix',
    DOCS: 'docs',
    PERF: 'perf',
} as const;

export type ChangelogBadgeType = (typeof CHANGELOG_BADGE_TYPE)[keyof typeof CHANGELOG_BADGE_TYPE];

export interface IChangelogEntry {
    readonly type: ChangelogBadgeType;
    readonly textKey: string;
}

export interface IChangelogRelease {
    readonly version: string;
    readonly date: string;
    readonly latest?: boolean;
    readonly summaryKey: string;
    readonly entries: readonly IChangelogEntry[];
}

export const CHANGELOG_RELEASES: readonly IChangelogRelease[] = [
    {
        version: 'v1.8.0',
        date: '2026-12-28',
        latest: true,
        summaryKey: 'CHANGELOG_GUIDE.RELEASES.V180.SUMMARY',
        entries: [
            { type: CHANGELOG_BADGE_TYPE.DOCS, textKey: 'CHANGELOG_GUIDE.RELEASES.V180.ITEM_1' },
            { type: CHANGELOG_BADGE_TYPE.FEAT, textKey: 'CHANGELOG_GUIDE.RELEASES.V180.ITEM_2' },
            { type: CHANGELOG_BADGE_TYPE.FEAT, textKey: 'CHANGELOG_GUIDE.RELEASES.V180.ITEM_3' },
            { type: CHANGELOG_BADGE_TYPE.FIX, textKey: 'CHANGELOG_GUIDE.RELEASES.V180.ITEM_4' },
        ],
    },
    {
        version: 'v1.7.0 – v1.7.1',
        date: '2026-12-23',
        summaryKey: 'CHANGELOG_GUIDE.RELEASES.V170.SUMMARY',
        entries: [
            { type: CHANGELOG_BADGE_TYPE.PERF, textKey: 'CHANGELOG_GUIDE.RELEASES.V170.ITEM_1' },
            { type: CHANGELOG_BADGE_TYPE.FEAT, textKey: 'CHANGELOG_GUIDE.RELEASES.V170.ITEM_2' },
            { type: CHANGELOG_BADGE_TYPE.FIX, textKey: 'CHANGELOG_GUIDE.RELEASES.V170.ITEM_3' },
        ],
    },
    {
        version: 'v1.6.0',
        date: '2026-12-23',
        summaryKey: 'CHANGELOG_GUIDE.RELEASES.V160.SUMMARY',
        entries: [
            { type: CHANGELOG_BADGE_TYPE.FEAT, textKey: 'CHANGELOG_GUIDE.RELEASES.V160.ITEM_1' },
            { type: CHANGELOG_BADGE_TYPE.FEAT, textKey: 'CHANGELOG_GUIDE.RELEASES.V160.ITEM_2' },
        ],
    },
    {
        version: 'v1.5.0',
        date: '2026-12-22',
        summaryKey: 'CHANGELOG_GUIDE.RELEASES.V150.SUMMARY',
        entries: [
            { type: CHANGELOG_BADGE_TYPE.FEAT, textKey: 'CHANGELOG_GUIDE.RELEASES.V150.ITEM_1' },
            { type: CHANGELOG_BADGE_TYPE.FEAT, textKey: 'CHANGELOG_GUIDE.RELEASES.V150.ITEM_2' },
            { type: CHANGELOG_BADGE_TYPE.FIX, textKey: 'CHANGELOG_GUIDE.RELEASES.V150.ITEM_3' },
        ],
    },
    {
        version: 'v1.4.0 – v1.4.1',
        date: '2026-12-21',
        summaryKey: 'CHANGELOG_GUIDE.RELEASES.V140.SUMMARY',
        entries: [
            { type: CHANGELOG_BADGE_TYPE.FEAT, textKey: 'CHANGELOG_GUIDE.RELEASES.V140.ITEM_1' },
            { type: CHANGELOG_BADGE_TYPE.FEAT, textKey: 'CHANGELOG_GUIDE.RELEASES.V140.ITEM_2' },
            { type: CHANGELOG_BADGE_TYPE.FEAT, textKey: 'CHANGELOG_GUIDE.RELEASES.V140.ITEM_3' },
        ],
    },
    {
        version: 'v1.3.0',
        date: '2026-12-18',
        summaryKey: 'CHANGELOG_GUIDE.RELEASES.V130.SUMMARY',
        entries: [
            { type: CHANGELOG_BADGE_TYPE.FEAT, textKey: 'CHANGELOG_GUIDE.RELEASES.V130.ITEM_1' },
            { type: CHANGELOG_BADGE_TYPE.FEAT, textKey: 'CHANGELOG_GUIDE.RELEASES.V130.ITEM_2' },
        ],
    },
    {
        version: 'v1.2.0',
        date: '2026-12-15',
        summaryKey: 'CHANGELOG_GUIDE.RELEASES.V120.SUMMARY',
        entries: [
            { type: CHANGELOG_BADGE_TYPE.FEAT, textKey: 'CHANGELOG_GUIDE.RELEASES.V120.ITEM_1' },
            { type: CHANGELOG_BADGE_TYPE.FEAT, textKey: 'CHANGELOG_GUIDE.RELEASES.V120.ITEM_2' },
        ],
    },
];
