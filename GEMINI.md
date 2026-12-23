# GEMINI.md — System Rules (ng-pi)

project:
  name: ng-pi
  repository: https://github.com/thanhtung1010/ng-pi
  type: Angular v21+ 6-package UI library (@ng-pi/*) & static-prerendered docs (projects/docs)
  packages:
    - projects/base (@ng-pi/base): deps = none (global tokens in projects/base/styles/theme.css)
    - projects/navigation, projects/data-entry, projects/feedback: deps = @ng-pi/base
    - projects/data-display, projects/geo: deps = @ng-pi/base, @ng-pi/data-entry
  data: static/frontend-only (local JSON or Signals; docs public assets in projects/docs/public/)
  design_truth:
    tokens: projects/base/styles/theme.css
    rules:
      - NEVER hardcode hex/px values from designs; always map to semantic tokens in theme.css.
      - NEVER read or modify .pen files unless explicitly requested for the active task.
  sizing: 4px scale; buttons max 40px (lg 40, md 36, sm 32); standard inputs 40px; typography 4px grid with 2px step (s1 16/24 600, s2 14/20 600, s3 12/16 600; b1 16/24 400, b2 14/20 400, b3 12/16 400; c1 12/16 500, c2 10/14 400; deprecated subtitle*/body*/caption* kept)
  ssr_and_seo:
    mode: outputMode "static" in angular.json (prerenders dist/docs/browser/index.html & per-route HTML; NEVER switch to outputMode "server")
    seo: meta tags, Title service, semantic HTML required
    hydration: provideClientHydration(); guard DOM/window/document with isPlatformBrowser or afterNextRender

stack:
  angular:
    standalone: default (omit standalone: true; no .module.ts files)
    reactivity: Signals (signal, computed, effect), OnPush, Zoneless-safe
    apis: inject() DI; input()/output()/model(); viewChild()/contentChild()
    control_flow: "@if, @for, @switch (no *ngIf/*ngFor)"
    templates: separate .ts & .html; ZERO function or getter calls in HTML (use computed)
  styling:
    ui_library: pure native nested CSS (.pi-<component> prefix + var(--pi-*) tokens) in projects/<package>/styles/<package>.css and theme.css; zero Tailwind
    docs_tailwind_v4: CSS-first @theme inline in projects/docs/src/styles.css; dark: via [data-theme="dark"]; mobile-first
    forbid: "@Component({ styles: [...] }), component-level .scss files, and inline hex/px overrides"
    hosts: block-level custom hosts must use display: block
  typescript:
    strict: true (no implicit any); prefer interface (I + PascalCase), readonly, ReadonlyArray<T>

conventions:
  naming: kebab-case files (omit type suffix when folder gives context); PascalCase classes; camelCase vars/fns; UPPER_SNAKE_CASE constants/enums/types; pi- selector prefix
  types_constants_enums:
    as_const_default: Define an exported UPPER_SNAKE_CASE `as const` object and derive its union type (`export type PiFoo = (typeof PI_FOO)[keyof typeof PI_FOO];`). Derive runtime validation sets via `new Set(Object.values(PI_FOO))` and export type guards (`isPiFoo(value: unknown): value is PiFoo`) instead of hardcoded string arrays. Use this for all public component/directive `input()` / `model()` / `output()` option sets, runtime allowlists, and serialized JSON/`localStorage`/SSR values so consumers can pass plain string literals in Angular templates (`mode="dark"`, `size="md"`).
    enum_internal_only: Use TypeScript `enum` only for strictly internal numeric state codes or bitwise flags (`1 << 0`) that never appear on a public component input, HTML template, or serialized JSON boundary (and avoid `enum` if `tsconfig` sets `erasableSyntaxOnly`).
    do_not_over_abstract: Leave one-off DOM/SVG tag names, CSS classes, WAI-ARIA role literals, and standard DOM event names as plain strings.
  exports: maintain barrel index.ts in every type folder; update tsconfig.json paths when adding new type folders
  packages: ALWAYS use npm install -E (--save-exact)
  testing: new components require a "should create" spec; run tests only when asked
  file_separation_constants_and_utilities:
    clean_implementation_files: Component, directive, service, and factory `.ts` files must contain only their primary exported class/factory and Angular metadata—never inline top-level helper functions or constant declarations.
    co_located_constant_and_util:
      - Extract module-level constants (`UPPER_SNAKE_CASE` defaults, limits, regexes, `as const` option maps, allowlist `Set`s, `InjectionToken`s) into `<feature>.constant.ts` (and keep types/interfaces in `<feature>.types.ts` or `<feature>.model.ts`). Never define static constants, regex patterns, or lookup maps inside `*.util.ts` / `*.utils.ts`.
      - Extract pure standalone helper functions into `<feature>.util.ts`.
      - Only create `.constant.ts` or `.util.ts` when an entry point actually has items to extract (never create empty files).
      - Re-export any public constants/helpers from the entry point's `public-api.ts` so public APIs remain 100% backward compatible.
  destroy_cleanup:
    - Always initialize `Subject`/`Observable`/signals as fields and register cleanup in `constructor()` via `DestroyRef.onDestroy` / `takeUntilDestroyed` / `effect((onCleanup) => ...)` so every `setTimeout`, `setInterval`, `requestAnimationFrame`, listener, subscription, and `Subject` is cleaned up on destroy.

execution_guardrails:
  forbid: NEVER run ng serve, npm start, background dev servers, browser checks, or build/test commands unless explicitly requested in the current prompt.
  verify_only: stop after editing files and let the user run builds manually unless the prompt explicitly asks to verify with a build.
