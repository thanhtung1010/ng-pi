import { PI_AVATAR_SIZE } from './avatar.types';

export const PIXEL_SIZES: Record<PI_AVATAR_SIZE, number> = {
    sm: 24,
    md: 32,
    lg: 40,
    xl: 48,
};

export const ICON_SIZES: Record<PI_AVATAR_SIZE, number> = {
    sm: 13,
    md: 16,
    lg: 20,
    xl: 24,
};

export const SAFE_DATA_IMAGE_PATTERN =
    /^data:image\/(png|jpeg|jpg|gif|webp|avif);base64,[a-z0-9+/=]+$/i;
