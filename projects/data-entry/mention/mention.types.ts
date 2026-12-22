export type PI_MENTION_STATUS = 'default' | 'error' | 'warning';
export type PI_MENTION_SIZE = 'sm' | 'md' | 'lg';

export interface IPiMentionOption<T = unknown> {
    readonly value: string;
    readonly label?: string;
    readonly avatar?: string;
    readonly icon?: string;
    readonly description?: string;
    readonly disabled?: boolean;
    readonly data?: T;
}

export interface IPiMentionSelectEvent<T = unknown> {
    readonly prefix: string;
    readonly option: IPiMentionOption<T>;
}

export interface IPiMentionOptionTemplateContext<T = unknown> {
    readonly $implicit: IPiMentionOption<T>;
    readonly prefix: string;
}
