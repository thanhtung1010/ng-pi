export const DOCS_BLOCK_SECTION = {
    ALL: 'all',
    AUTH: 'auth',
    ADMIN_CRUD: 'admin-crud',
    SETTINGS: 'settings',
} as const;

export type DocsBlockSection =
    (typeof DOCS_BLOCK_SECTION)[keyof typeof DOCS_BLOCK_SECTION];

export const DOCS_BLOCK_SECTIONS: ReadonlySet<string> = new Set(
    Object.values(DOCS_BLOCK_SECTION)
);

export function isDocsBlockSection(value: unknown): value is DocsBlockSection {
    return typeof value === 'string' && DOCS_BLOCK_SECTIONS.has(value);
}

export interface IAdminAccountRow extends Record<string, unknown> {
    readonly id: string;
    readonly name: string;
    readonly email: string;
    readonly role: string;
    readonly plan: string;
    readonly region: string;
    readonly status: 'Active' | 'Invited' | 'Suspended';
    readonly lastActive: string;
    readonly mfaEnabled: boolean;
}
