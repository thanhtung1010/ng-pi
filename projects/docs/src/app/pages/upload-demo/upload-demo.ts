import { ChangeDetectionStrategy, Component, DestroyRef, inject, signal } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';
import { PiModal } from '@ng-pi/feedback/modal';
import { IPiUploadFile, IPiUploadRequest, PiUpload } from '@ng-pi/data-entry/upload';
import { ApiTableComponent, IApiTableRow } from '../../components/api-table/api-table';
import { DemoCardComponent } from '../../components/demo-card/demo-card';

@Component({
    selector: 'docs-upload-demo-page',
    imports: [TranslatePipe, DemoCardComponent, ApiTableComponent, PiUpload, PiModal],
    templateUrl: './upload-demo.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UploadDemoPageComponent {
    protected readonly files = signal<readonly IPiUploadFile[]>([
        { uid: '1', name: 'design-tokens.json', sizeLabel: '142 KB', status: 'uploading', percent: 68 },
        { uid: '2', name: 'brand-guidelines.pdf', sizeLabel: '2.4 MB', status: 'done', percent: 100 },
        { uid: '3', name: 'oversized-video.mp4', status: 'error', error: 'Exceeds 25 MB limit' },
    ]);

    protected readonly pictureFiles = signal<readonly IPiUploadFile[]>([
        {
            uid: 'p1',
            name: 'hero-banner.png',
            sizeLabel: '420 KB',
            status: 'done',
            percent: 100,
            thumbUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="120" height="120"%3E%3Crect width="120" height="120" fill="%236622cc"/%3E%3Ccircle cx="60" cy="60" r="28" fill="%23a475eb"/%3E%3C/svg%3E',
        },
    ]);

    protected readonly cardFiles = signal<readonly IPiUploadFile[]>([
        {
            uid: 'c1',
            name: 'avatar.png',
            sizeLabel: '96 KB',
            status: 'done',
            percent: 100,
            thumbUrl: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="120" height="120"%3E%3Crect width="120" height="120" fill="%2310b981"/%3E%3Crect x="30" y="30" width="60" height="60" rx="12" fill="%23d1fae5"/%3E%3C/svg%3E',
        },
    ]);

    protected readonly simulatedFiles = signal<readonly IPiUploadFile[]>([]);
    protected readonly previewModalOpen = signal(false);
    protected readonly previewFile = signal<IPiUploadFile | null>(null);

    private readonly _destroyRef = inject(DestroyRef);
    private readonly _activeTimers = new Set<ReturnType<typeof setInterval>>();

    constructor() {
        this._destroyRef.onDestroy(() => {
            for (const timer of this._activeTimers) {
                clearInterval(timer);
            }
            this._activeTimers.clear();
        });
    }

    protected readonly simulatedRequest = (req: IPiUploadRequest): { unsubscribe: () => void } => {
        let progress = 0;
        const timer = setInterval(() => {
            progress += 25;
            if (progress < 100) {
                req.onProgress(progress);
            } else {
                clearInterval(timer);
                this._activeTimers.delete(timer);
                req.onSuccess({ ok: true });
            }
        }, 300);
        this._activeTimers.add(timer);
        return {
            unsubscribe: () => {
                clearInterval(timer);
                this._activeTimers.delete(timer);
            },
        };
    };

    protected readonly code = `import { Component, signal } from '@angular/core';
import { IPiUploadFile, PiUpload } from '@ng-pi/data-entry/upload';

@Component({
    selector: 'app-upload-basic',
    standalone: true,
    imports: [PiUpload],
    template: \`
        <upload mode="dropzone" multiple accept="image/*,.pdf" [maxSize]="5" [maxCount]="5" [(files)]="files" />
    \`,
})
export class UploadBasicComponent {
    protected readonly files = signal<readonly IPiUploadFile[]>([]);
}`;

    protected readonly listTypesCode = `import { Component, signal } from '@angular/core';
import { IPiUploadFile, PiUpload } from '@ng-pi/data-entry/upload';

@Component({
    selector: 'app-upload-list-types',
    standalone: true,
    imports: [PiUpload],
    template: \`
        <upload listType="picture" accept="image/*" [(files)]="pictureFiles" />
        <upload listType="picture-card" accept="image/*" [maxCount]="4" [(files)]="cardFiles" (preview)="onPreview(\$event)" />
    \`,
})
export class UploadListTypesComponent {
    protected readonly pictureFiles = signal<readonly IPiUploadFile[]>([]);
    protected readonly cardFiles = signal<readonly IPiUploadFile[]>([]);

    protected onPreview(file: IPiUploadFile): void {
        console.log('Preview:', file);
    }
}`;

    protected readonly lifecycleCode = `import { Component, signal } from '@angular/core';
import { IPiUploadFile, IPiUploadRequest, PiUpload } from '@ng-pi/data-entry/upload';

@Component({
    selector: 'app-upload-lifecycle',
    standalone: true,
    imports: [PiUpload],
    template: \`
        <upload
            mode="dropzone"
            multiple
            accept="image/*,.pdf"
            [maxSize]="2"
            [customRequest]="simulatedRequest"
            [(files)]="simulatedFiles"
        />
    \`,
})
export class UploadLifecycleComponent {
    protected readonly simulatedFiles = signal<readonly IPiUploadFile[]>([]);

    protected readonly simulatedRequest = (req: IPiUploadRequest): { unsubscribe: () => void } => {
        let progress = 0;
        const timer = setInterval(() => {
            progress += 25;
            if (progress < 100) req.onProgress(progress);
            else {
                clearInterval(timer);
                req.onSuccess({ ok: true });
            }
        }, 300);
        return { unsubscribe: () => clearInterval(timer) };
    };
}`;

    protected readonly apiRows: readonly IApiTableRow[] = [
        { name: 'mode', kind: 'input', type: "'button' | 'dropzone'", defaultValue: "'button'", description: 'DATA_ENTRY.UPLOAD.API.MODE' },
        { name: 'files', kind: 'model', type: 'readonly IPiUploadFile[]', defaultValue: '[]', description: 'DATA_ENTRY.UPLOAD.API.FILES' },
        { name: 'multiple', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_ENTRY.UPLOAD.API.MULTIPLE' },
        { name: 'accept', kind: 'input', type: 'string', defaultValue: "''", description: 'DATA_ENTRY.UPLOAD.API.ACCEPT' },
        { name: 'maxSize', kind: 'input', type: 'number | null', defaultValue: 'null', description: 'DATA_ENTRY.UPLOAD.API.MAX_SIZE' },
        { name: 'maxCount', kind: 'input', type: 'number | null', defaultValue: 'null', description: 'DATA_ENTRY.UPLOAD.API.MAX_COUNT' },
        { name: 'directory', kind: 'input', type: 'boolean', defaultValue: 'false', description: 'DATA_ENTRY.UPLOAD.API.DIRECTORY' },
        { name: 'listType', kind: 'input', type: "'text' | 'picture' | 'picture-card'", defaultValue: "'text'", description: 'DATA_ENTRY.UPLOAD.API.LIST_TYPE' },
        { name: 'showUploadList', kind: 'input', type: 'boolean', defaultValue: 'true', description: 'DATA_ENTRY.UPLOAD.API.SHOW_LIST' },
        { name: 'title / hint', kind: 'input', type: 'string', defaultValue: "''", description: 'DATA_ENTRY.UPLOAD.API.TITLE_HINT' },
        { name: 'beforeUpload', kind: 'input', type: '((file: File, list: File[]) => boolean | Promise<boolean>) | null', defaultValue: 'null', description: 'DATA_ENTRY.UPLOAD.API.BEFORE_UPLOAD' },
        { name: 'customRequest', kind: 'input', type: '((req: IPiUploadRequest) => { unsubscribe?: () => void } | void) | null', defaultValue: 'null', description: 'DATA_ENTRY.UPLOAD.API.CUSTOM_REQUEST' },
        { name: 'preview / remove', kind: 'output', type: 'IPiUploadFile', defaultValue: '—', description: 'DATA_ENTRY.UPLOAD.API.PREVIEW_REMOVE' },
    ];

    protected onPreview(file: IPiUploadFile): void {
        this.previewFile.set(file);
        this.previewModalOpen.set(true);
    }
}
