import { IPiUploadFile } from './upload.types';

export const OS_JUNK_FILES = new Set(['.DS_Store', 'Thumbs.db', 'desktop.ini']);

export const EMPTY_FILES: readonly IPiUploadFile[] = [];
