export type PI_AUTOCOMPLETE_SIZE = 'sm' | 'md' | 'lg';

export interface IPiAutocompleteOption {
    readonly value: string;
    readonly label: string;
    readonly disabled?: boolean;
}
