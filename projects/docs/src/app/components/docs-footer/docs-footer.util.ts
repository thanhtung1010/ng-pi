import {
    FEEDBACK_EMAIL_ADDRESS,
    FEEDBACK_GITHUB_ISSUE_URL,
} from './docs-footer.constant';
import { IDocsFeedbackPayload } from './docs-footer.types';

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
    const params = new URLSearchParams({ title, body });
    return `${FEEDBACK_GITHUB_ISSUE_URL}?${params.toString()}`;
}

export function buildFeedbackMailtoUrl(payload: IDocsFeedbackPayload): string {
    const subject = `[ng-pi ${payload.version}] ${payload.category}`;
    const body = formatFeedbackBody(payload);
    const params = new URLSearchParams({ subject, body });
    return `mailto:${FEEDBACK_EMAIL_ADDRESS}?${params.toString()}`;
}
