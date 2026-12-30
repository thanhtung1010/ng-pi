import { ChangeDetectionStrategy, Component, RESPONSE_INIT, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonComponent } from '@ng-pi/base/button';
import { ResultComponent } from '@ng-pi/base/result';

@Component({
    selector: 'docs-not-found-page',
    imports: [RouterLink, ButtonComponent, ResultComponent],
    templateUrl: './not-found.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    host: {
        class: 'block py-8',
    },
})
export class NotFoundPageComponent {
    private readonly _responseInit = inject(RESPONSE_INIT, { optional: true });

    constructor() {
        if (this._responseInit) {
            this._responseInit.status = 404;
            this._responseInit.statusText = 'Not Found';
        }
    }
}
