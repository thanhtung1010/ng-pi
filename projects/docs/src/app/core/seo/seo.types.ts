export interface IStaticRouteSeoMeta {
    readonly pageTitle: string;
    readonly description: string;
    readonly isRootPage: boolean;
    readonly isComponentPage: boolean;
    readonly isNotFound?: boolean;
    readonly sectionName: string;
    readonly sectionUrl: string;
    readonly itemTitle: string;
    readonly entryPoint?: string;
}

export interface IResolvedRouteSeoMeta extends IStaticRouteSeoMeta {
    readonly fullTitle: string;
    readonly canonicalUrl: string;
}
