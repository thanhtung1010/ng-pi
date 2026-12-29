import { IPiSelectOption } from '@ng-pi/data-entry/select';
import {
    DOCS_FEEDBACK_CATEGORY,
    IDocsFooterColumn,
} from './docs-footer.types';

export const FEEDBACK_GITHUB_ISSUE_URL = 'https://github.com/thanhtung1010/ng-pi/issues/new';
export const FEEDBACK_EMAIL_ADDRESS = 'tungthedev@gmail.com';
export const FOOTER_SIGNATURE_TEXT = 'Made with ❤️ by Tùng Trịnh';

export const FEEDBACK_CATEGORY_OPTIONS: readonly IPiSelectOption[] = [
    {
        value: DOCS_FEEDBACK_CATEGORY.BUG_REPORT,
        label: DOCS_FEEDBACK_CATEGORY.BUG_REPORT,
    },
    {
        value: DOCS_FEEDBACK_CATEGORY.NEW_COMPONENT_REQUEST,
        label: DOCS_FEEDBACK_CATEGORY.NEW_COMPONENT_REQUEST,
    },
    {
        value: DOCS_FEEDBACK_CATEGORY.DOCS_AI_SKILL_ISSUE,
        label: DOCS_FEEDBACK_CATEGORY.DOCS_AI_SKILL_ISSUE,
    },
    {
        value: DOCS_FEEDBACK_CATEGORY.GENERAL_CONTACT,
        label: DOCS_FEEDBACK_CATEGORY.GENERAL_CONTACT,
    },
];

export const FEEDBACK_RATE_TOOLTIPS: readonly string[] = [
    'Needs work',
    'Fair',
    'Good',
    'Great',
    'Awesome',
];

export const DOCS_FOOTER_COLUMNS: readonly IDocsFooterColumn[] = [
    {
        id: 'resources',
        title: 'Resources',
        items: [
            {
                id: 'fl-pi',
                label: 'fl-pi',
                subtitle: 'Flutter',
                href: 'https://fl-pi.tfe.id.vn',
                external: true,
                icon: 'sparkles',
            },
            {
                id: 'angular',
                label: 'Angular',
                href: 'https://angular.dev',
                external: true,
            },
            {
                id: 'angular-aria',
                label: 'Angular ARIA',
                href: 'https://angular.dev/guide/aria/overview',
                external: true,
            },
            {
                id: 'angular-cdk',
                label: 'Angular CDK',
                href: 'https://material.angular.dev/cdk',
                external: true,
            },
            {
                id: 'angular-cli',
                label: 'Angular CLI',
                href: 'https://angular.dev/tools/cli',
                external: true,
            },
            {
                id: 'npm-packages',
                label: 'npm Packages',
                href: 'https://www.npmjs.com/org/ng-pi',
                external: true,
            },
        ],
    },
    {
        id: 'contact',
        title: 'Contact',
        items: [
            {
                id: 'github',
                label: 'GitHub',
                href: 'https://github.com/thanhtung1010/ng-pi',
                external: true,
            },
            {
                id: 'discussions',
                label: 'Discussions',
                href: 'https://github.com/thanhtung1010/ng-pi/discussions',
                external: true,
            },
            {
                id: 'email',
                label: 'Email',
                href: 'mailto:tungthedev@gmail.com',
                external: false,
            },
            {
                id: 'portfolio',
                label: 'Portfolio',
                href: 'https://tfe.id.vn',
                external: true,
            },
        ],
    },
    {
        id: 'help',
        title: 'Help',
        items: [
            {
                id: 'changelog',
                label: 'Changelog',
                href: 'https://github.com/thanhtung1010/ng-pi/releases',
                external: true,
            },
            {
                id: 'bug-report',
                label: 'Bug Report',
                href: 'https://github.com/thanhtung1010/ng-pi/issues/new',
                external: true,
            },
            {
                id: 'send-feedback',
                label: 'Send Feedback',
                action: 'feedback',
                icon: 'message-square',
            },
            {
                id: 'llms-txt',
                label: 'llms.txt',
                href: 'https://ng-pi.tfe.id.vn/llms.txt',
                external: true,
            },
            {
                id: 'agent-skill',
                label: 'Agent Skill',
                href: 'https://github.com/thanhtung1010/ng-pi-skills',
                external: true,
            },
        ],
    },
];
