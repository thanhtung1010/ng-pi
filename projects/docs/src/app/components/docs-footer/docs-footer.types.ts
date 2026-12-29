export const DOCS_FEEDBACK_CATEGORY = {
    BUG_REPORT: 'Bug Report',
    NEW_COMPONENT_REQUEST: 'New Component Request',
    DOCS_AI_SKILL_ISSUE: 'Docs / AI Skill Issue',
    GENERAL_CONTACT: 'General Contact',
} as const;

export type DocsFeedbackCategory =
    (typeof DOCS_FEEDBACK_CATEGORY)[keyof typeof DOCS_FEEDBACK_CATEGORY];

export const DOCS_FEEDBACK_CATEGORIES: ReadonlySet<string> = new Set(
    Object.values(DOCS_FEEDBACK_CATEGORY)
);

export function isDocsFeedbackCategory(value: unknown): value is DocsFeedbackCategory {
    return typeof value === 'string' && DOCS_FEEDBACK_CATEGORIES.has(value);
}

export interface IDocsFooterItem {
    readonly id: string;
    readonly label: string;
    readonly subtitle?: string;
    readonly href?: string;
    readonly external?: boolean;
    readonly action?: 'feedback';
    readonly icon?: string;
}

export interface IDocsFooterColumn {
    readonly id: string;
    readonly title: string;
    readonly items: readonly IDocsFooterItem[];
}

export interface IDocsFeedbackPayload {
    readonly category: DocsFeedbackCategory;
    readonly rating: number;
    readonly message: string;
    readonly version: string;
    readonly preset: string;
    readonly density: string;
    readonly themeMode: string;
}
