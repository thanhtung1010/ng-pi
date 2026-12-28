import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Injectable, PLATFORM_ID, inject, signal } from '@angular/core';
import { DEFAULT_PI_ICON_SPRITE_URL, PI_ICON_CONFIG } from './icon.tokens';
import { SYMBOL_PRESENTATION_ATTRS } from './icon.constant';

@Injectable({
    providedIn: 'root',
})
export class IconService {
    private readonly _platformId = inject(PLATFORM_ID);
    private readonly _document = inject(DOCUMENT);
    private readonly _http = inject(HttpClient, { optional: true });
    private readonly _config = inject(PI_ICON_CONFIG, { optional: true });

    private readonly _cache = new Map<string, string>();
    private readonly _inProgressRequests = new Map<string, Promise<string>>();
    private readonly _loadedSprites = new Set<string>();
    private readonly _loadingSprites = new Map<string, Promise<void>>();
    private readonly _loadingIcons = new Map<string, Promise<void>>();
    private readonly _registeredSymbolIds = new Set<string>();
    private _initPromise: Promise<void> | null = null;

    readonly spriteSymbols = signal<readonly string[]>([]);
    readonly defaultSize: number | string = this._config?.defaultSize ?? '1em';

    constructor() {
        if (isPlatformBrowser(this._platformId)) {
            void this.init();
        }
    }

    async init(): Promise<void> {
        if (!isPlatformBrowser(this._platformId)) {
            return;
        }

        if (!this._initPromise) {
            const urls = this._resolveInitialSpriteUrls();
            this._initPromise = this._loadInitialSprites(urls);
        }

        await this._initPromise;
    }

    async registerIcon(name: string, path: string): Promise<void> {
        if (!isPlatformBrowser(this._platformId) || !name || !path) {
            return;
        }

        if (this._registeredSymbolIds.has(name)) {
            return;
        }

        let task = this._loadingIcons.get(name);
        if (!task) {
            task = this._loadAndRegisterIcon(name, this.resolveUrl(path));
            this._loadingIcons.set(name, task);
        }

        await task;
    }

    async registerIcons(icons: Readonly<Record<string, string>>): Promise<void> {
        if (!isPlatformBrowser(this._platformId)) {
            return;
        }

        const entries = Object.entries(icons);
        if (entries.length === 0) {
            return;
        }

        await Promise.all(entries.map(([name, path]) => this.registerIcon(name, path)));
    }

    async registerSprite(path: string): Promise<void> {
        if (!isPlatformBrowser(this._platformId) || !path) {
            return;
        }

        const resolvedPath = this.resolveUrl(path);
        if (!resolvedPath || this._loadedSprites.has(resolvedPath)) {
            return;
        }

        let task = this._loadingSprites.get(resolvedPath);
        if (!task) {
            task = this._loadAndRegisterSprite(resolvedPath);
            this._loadingSprites.set(resolvedPath, task);
        }

        await task;
    }

    loadSprite(url: string): Promise<void> {
        if (!url || !isPlatformBrowser(this._platformId)) {
            return Promise.resolve();
        }
        return this.registerSprite(url);
    }

    resolveUrl(src: string): string {
        if (!src) return '';
        if (
            src.startsWith('http://') ||
            src.startsWith('https://') ||
            src.startsWith('//') ||
            src.startsWith('/') ||
            src.startsWith('data:')
        ) {
            return src;
        }

        const baseUrl = this._config?.baseUrl ?? '';
        if (!baseUrl) return src;
        const normalizedBase = baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`;
        return `${normalizedBase}${src}`;
    }

    resolveSymbolId(name: string): string {
        const prefix = this._config?.symbolPrefix ?? '';
        if (!prefix || name.startsWith(prefix)) {
            return name;
        }
        return `${prefix}${name}`;
    }

    getSvg(url: string): Promise<string> {
        if (!url || !isPlatformBrowser(this._platformId)) {
            return Promise.resolve('');
        }

        const cached = this._cache.get(url);
        if (cached !== undefined) {
            return Promise.resolve(cached);
        }

        const existingRequest = this._inProgressRequests.get(url);
        if (existingRequest) {
            return existingRequest;
        }

        const request = this._fetchSvgText(url)
            .then((raw) => {
                const sanitized = this.sanitizeSvg(raw);
                if (sanitized) {
                    this._cache.set(url, sanitized);
                }
                return sanitized;
            })
            .catch(() => '')
            .finally(() => {
                this._inProgressRequests.delete(url);
            });

        this._inProgressRequests.set(url, request);
        return request;
    }

    private _fetchSvgText(url: string): Promise<string> {
        if (this._http) {
            return new Promise<string>((resolve, reject) => {
                this._http!.get(url, { responseType: 'text' }).subscribe({
                    next: resolve,
                    error: reject,
                });
            });
        }
        return this._fetchRawSvg(url);
    }

    sanitizeSvg(raw: string): string {
        if (!raw) return '';

        const normalizedRaw = raw
            .trim()
            .replace(/^<svg\b([^>]*)>/i, (_match, attrs: string) => {
                let updatedAttrs = attrs.replace(/\s+hidden(?=\s|>|$)/gi, ' aria-hidden="true"');
                if (!/\bxmlns\s*=/i.test(updatedAttrs)) {
                    updatedAttrs = ` xmlns="http://www.w3.org/2000/svg"${updatedAttrs}`;
                }
                return `<svg${updatedAttrs}>`;
            });

        if (isPlatformBrowser(this._platformId) && typeof DOMParser !== 'undefined') {
            const doc = new DOMParser().parseFromString(normalizedRaw, 'image/svg+xml');
            if (doc.querySelector('parsererror')) {
                return '';
            }

            const svg = doc.documentElement;
            if (!svg || svg.nodeName.toLowerCase() !== 'svg') {
                return '';
            }

            this._stripUnsafeNodesAndAttributes(svg);
            return svg.outerHTML;
        }

        return raw
            .replace(
                /<(script|foreignObject|iframe|object|embed|style|animate|animateTransform|animateMotion|mpath|set|feImage|discard|handler|listener|link|meta|base)\b[\s\S]*?<\/\1>/gi,
                ''
            )
            .replace(
                /<(script|foreignObject|iframe|object|embed|style|animate|animateTransform|animateMotion|mpath|set|feImage|discard|handler|listener|link|meta|base)\b[^>]*\/?>/gi,
                ''
            )
            .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, '')
            .replace(
                /\s(href|xlink:href|src|data)\s*=\s*(?:"\s*(?:javascript|vbscript|data:text\/html|data:image\/svg\+xml|https?:|\/\/)[^"]*"|'\s*(?:javascript|vbscript|data:text\/html|data:image\/svg\+xml|https?:|\/\/)[^']*'|\s*(?:javascript|vbscript|data:text\/html|data:image\/svg\+xml|https?:|\/\/)[^\s>]+)/gi,
                ''
            );
    }

    private async _loadInitialSprites(urls: readonly string[]): Promise<void> {
        if (this._config?.preload) {
            for (const url of urls) {
                this._ensurePreloadLink(this.resolveUrl(url));
            }
        }
        await Promise.all(urls.map((url) => this.registerSprite(url)));
    }

    private _ensurePreloadLink(resolvedUrl: string): void {
        if (!resolvedUrl || !isPlatformBrowser(this._platformId)) {
            return;
        }
        const head = this._document.head;
        if (!head) {
            return;
        }
        const selector = `link[rel="preload"][href="${resolvedUrl.replace(/"/g, '\\"')}"]`;
        if (head.querySelector(selector)) {
            return;
        }
        const link = this._document.createElement('link');
        link.rel = 'preload';
        link.as = 'fetch';
        link.crossOrigin = 'anonymous';
        link.href = resolvedUrl;
        head.appendChild(link);
    }

    private async _loadAndRegisterIcon(name: string, resolvedPath: string): Promise<void> {
        try {
            const svgEl = await this._fetchAndParseSvg(resolvedPath);
            if (!svgEl || this._registeredSymbolIds.has(name)) {
                return;
            }

            const container = this._ensureSpriteContainer();
            if (!container) {
                return;
            }

            const symbol = this._document.createElementNS(
                'http://www.w3.org/2000/svg',
                'symbol'
            );
            symbol.setAttribute('id', name);

            for (const attrName of SYMBOL_PRESENTATION_ATTRS) {
                const attrValue = svgEl.getAttribute(attrName);
                if (attrValue !== null) {
                    symbol.setAttribute(attrName, attrValue);
                }
            }

            for (const child of Array.from(svgEl.childNodes)) {
                symbol.appendChild(this._document.importNode(child, true));
            }

            container.appendChild(symbol);
            this._registeredSymbolIds.add(name);
            this.spriteSymbols.update((existing) =>
                existing.includes(name) ? existing : [...existing, name]
            );
        } catch {
            // Ignore failed icon fetches/parses.
        } finally {
            this._loadingIcons.delete(name);
        }
    }

    private async _loadAndRegisterSprite(resolvedPath: string): Promise<void> {
        try {
            const svgEl = await this._fetchAndParseSvg(resolvedPath);
            if (!svgEl) {
                return;
            }

            const container = this._ensureSpriteContainer();
            if (!container) {
                return;
            }

            const symbolEls = Array.from(svgEl.querySelectorAll('symbol[id]'));
            const addedIds: string[] = [];

            for (const symbolEl of symbolEls) {
                const id = symbolEl.getAttribute('id') ?? '';
                if (!id || this._registeredSymbolIds.has(id)) {
                    continue;
                }

                const importedSymbol = this._document.importNode(symbolEl, true);
                container.appendChild(importedSymbol);
                this._registeredSymbolIds.add(id);
                addedIds.push(id);
            }

            if (addedIds.length > 0) {
                this.spriteSymbols.update((existing) => [...existing, ...addedIds]);
            }

            this._loadedSprites.add(resolvedPath);
        } catch {
            // Ignore failed sprite fetches/parses.
        } finally {
            this._loadingSprites.delete(resolvedPath);
        }
    }

    private async _fetchRawSvg(url: string): Promise<string> {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`Failed to fetch SVG (${response.status}): ${url}`);
        }
        return response.text();
    }

    private _resolveInitialSpriteUrls(): readonly string[] {
        if (this._config?.spriteUrls?.length) {
            return this._config.spriteUrls;
        }
        if (this._config?.spriteUrl) {
            return [this._config.spriteUrl];
        }
        return [DEFAULT_PI_ICON_SPRITE_URL];
    }

    private async _fetchAndParseSvg(url: string): Promise<Element | null> {
        if (!isPlatformBrowser(this._platformId) || typeof DOMParser === 'undefined') {
            return null;
        }

        const response = await fetch(url);
        if (!response.ok) {
            return null;
        }

        const raw = await response.text();
        if (!raw) {
            return null;
        }

        const doc = new DOMParser().parseFromString(raw.trim(), 'image/svg+xml');
        if (doc.querySelector('parsererror')) {
            return null;
        }

        const svg = doc.documentElement;
        if (!svg || svg.nodeName.toLowerCase() !== 'svg') {
            return null;
        }

        this._stripUnsafeNodesAndAttributes(svg);
        return svg;
    }

    private _ensureSpriteContainer(): SVGSVGElement | null {
        const body = this._document.body;
        if (!body) {
            return null;
        }

        let svgContainer = body.querySelector<SVGSVGElement>('svg[data-pi-icon-sprites="true"]');
        if (!svgContainer) {
            svgContainer = this._document.createElementNS(
                'http://www.w3.org/2000/svg',
                'svg'
            );
            svgContainer.setAttribute('data-pi-icon-sprites', 'true');
            svgContainer.setAttribute('aria-hidden', 'true');
            svgContainer.style.display = 'none';
            body.insertBefore(svgContainer, body.firstChild);
        }

        return svgContainer;
    }

    private _stripUnsafeNodesAndAttributes(root: Element): void {
        const unsafeNodes = root.querySelectorAll(
            'script, foreignObject, iframe, object, embed, style, animate, animateTransform, animateMotion, mpath, set, feImage, discard, handler, listener, link, meta, base'
        );
        for (const node of Array.from(unsafeNodes)) {
            node.remove();
        }

        const allElements = [root, ...Array.from(root.querySelectorAll('*'))];
        for (const el of allElements) {
            for (const attr of Array.from(el.attributes)) {
                const name = attr.name.toLowerCase();
                // Remove ASCII control chars & whitespace when inspecting URL protocols
                const normalizedValue = attr.value
                    .replace(/[\u0000-\u0020\u007f]+/g, '')
                    .toLowerCase();
                if (name.startsWith('on')) {
                    el.removeAttribute(attr.name);
                } else if (
                    name === 'href' ||
                    name === 'xlink:href' ||
                    name === 'src' ||
                    name === 'data'
                ) {
                    if (
                        normalizedValue.startsWith('javascript:') ||
                        normalizedValue.startsWith('vbscript:') ||
                        normalizedValue.startsWith('data:text/html') ||
                        normalizedValue.startsWith('data:image/svg+xml') ||
                        normalizedValue.startsWith('http:') ||
                        normalizedValue.startsWith('https:') ||
                        normalizedValue.startsWith('//')
                    ) {
                        el.removeAttribute(attr.name);
                    }
                } else if (
                    name === 'style' &&
                    /expression\s*\(|url\s*\(|javascript:|vbscript:|data:text\/html/i.test(
                        normalizedValue
                    )
                ) {
                    el.removeAttribute(attr.name);
                }
            }
        }
    }
}
