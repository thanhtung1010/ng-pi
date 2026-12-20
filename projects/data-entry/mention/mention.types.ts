export type PI_MENTION_STATUS = 'default' | 'error' | 'warning';

export interface IPiMentionOption {
    readonly value: string;
    readonly label: string;
    readonly description?: string;
    readonly icon?: string;
    readonly disabled?: boolean;
}

export interface IPiMentionSelectEvent {
    readonly prefix: string;
    readonly option: IPiMentionOption;
}
