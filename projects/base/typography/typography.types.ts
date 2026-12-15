export type PI_TYPOGRAPHY_VARIANT =
    | 'h1'
    | 'h2'
    | 'h3'
    | 'h4'
    | 'h5'
    | 's1'
    | 's2'
    | 's3'
    | 'b1'
    | 'b2'
    | 'b3'
    | 'c1'
    | 'c2'
    /** @deprecated Use 's1' */
    | 'subtitle1'
    /** @deprecated Use 's2' */
    | 'subtitle2'
    /** @deprecated Use 's3' */
    | 'subtitle3'
    /** @deprecated Use 'b1' */
    | 'body1'
    /** @deprecated Use 'b2' */
    | 'body2'
    /** @deprecated Use 'b3' */
    | 'body3'
    /** @deprecated Use 'c1' */
    | 'caption1'
    /** @deprecated Use 'c2' */
    | 'caption2';

export type PI_TYPOGRAPHY_COLOR =
    | 'primary'
    | 'secondary'
    | 'tertiary'
    | 'disabled'
    | 'highlight'
    | 'success'
    | 'warning'
    | 'danger';

export type PI_TYPOGRAPHY_WEIGHT = 'normal' | 'medium' | 'semibold' | 'bold';
