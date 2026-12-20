import { InjectionToken } from '@angular/core';

export type PI_IMAGE_FIT = 'cover' | 'contain' | 'fill' | 'none' | 'scale-down';
export type PI_IMAGE_RADIUS = 'none' | 'sm' | 'md' | 'lg' | 'full';
export type PI_IMAGE_LOADING = 'lazy' | 'eager';
export type PI_IMAGE_STATUS = 'loading' | 'loaded' | 'error';

export interface IPiImagePreviewItem {
    readonly id: string;
    readonly src: string;
    readonly alt: string;
}

export interface IPiImageTransform {
    readonly scale: number;
    readonly rotate: number;
    readonly flipX: boolean;
    readonly flipY: boolean;
    readonly translateX: number;
    readonly translateY: number;
}

export interface IPiImagePreviewGroupContext {
    register(item: IPiImagePreviewItem): void;
    update(item: IPiImagePreviewItem): void;
    unregister(id: string): void;
    openById(id: string): void;
}

export const PI_IMAGE_PREVIEW_GROUP = new InjectionToken<IPiImagePreviewGroupContext>(
    'PI_IMAGE_PREVIEW_GROUP'
);
