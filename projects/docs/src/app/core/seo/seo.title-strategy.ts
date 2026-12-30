import { Injectable, Injector, inject } from '@angular/core';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { SeoService } from './seo.service';

@Injectable({
    providedIn: 'root',
})
export class DocsTitleStrategy extends TitleStrategy {
    private readonly _injector = inject(Injector);

    override updateTitle(snapshot: RouterStateSnapshot): void {
        this._injector.get(SeoService).updateForUrl(snapshot.url);
    }
}
