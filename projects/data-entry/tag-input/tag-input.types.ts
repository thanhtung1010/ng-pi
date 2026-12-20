export type PI_TAG_INPUT_SIZE = 'sm' | 'md' | 'lg';
export type PI_TAG_INPUT_STATUS = 'default' | 'error' | 'warning';
export type PI_TAG_REJECT_REASON = 'empty' | 'duplicate' | 'max-tags' | 'max-length' | 'invalid';

export interface IPiTagRejectEvent {
    readonly value: string;
    readonly reason: PI_TAG_REJECT_REASON;
}
