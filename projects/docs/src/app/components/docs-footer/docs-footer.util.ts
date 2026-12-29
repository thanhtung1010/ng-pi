import {
    FEEDBACK_EMAIL_ADDRESS,
    FEEDBACK_GITHUB_ISSUE_URL,
} from './docs-footer.constant';
import { IDocsFeedbackPayload } from './docs-footer.types';

export function isSafeFooterHref(href: string | undefined): boolean {
    if (!href) return false;
    const trimmed = href.trim();
    if (!trimmed) return false;
    if (trimmed.startsWith('mailto:')) {
        return /^mailto:[^\s@]+@[^\s@]+\.[^\s@]+(\?.*)?$/i.test(trimmed);
    }
    try {
        const parsed = new URL(trimmed);
        return parsed.protocol === 'https:';
    } catch {
        return false;
    }
}

export function formatFeedbackBody(payload: IDocsFeedbackPayload): string {
    const trimmedMessage = payload.message.trim() || '(No additional details provided)';
    const ratingLine = payload.rating > 0 ? `${payload.rating} / 5` : 'Not rated';

    return [
        `### Category`,
        payload.category,
        '',
        `### Rating`,
        ratingLine,
        '',
        `### Feedback`,
        trimmedMessage,
        '',
        `### Environment Metadata`,
        `- Library Version: ${payload.version}`,
        `- Active Preset: ${payload.preset}`,
        `- Active Density: ${payload.density}`,
        `- Theme Mode: ${payload.themeMode}`,
    ].join('\n');
}

export function buildFeedbackGithubIssueUrl(payload: IDocsFeedbackPayload): string {
    const title = `[${payload.category}] Feedback (${payload.version})`;
    const body = formatFeedbackBody(payload);
    return `${FEEDBACK_GITHUB_ISSUE_URL}?title=${encodeURIComponent(title)}&body=${encodeURIComponent(body)}`;
}

export function buildFeedbackMailtoUrl(payload: IDocsFeedbackPayload): string {
    const subject = `[ng-pi ${payload.version}] ${payload.category}`;
    const body = formatFeedbackBody(payload);
    return `mailto:${FEEDBACK_EMAIL_ADDRESS}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
