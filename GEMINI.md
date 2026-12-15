# GEMINI.md — System Rules (ng-pi)

project:
  name: ng-pi
  repository: https://github.com/thanhtung1010/ng-pi
  type: Angular v22+ 6-package UI library (@ng-pi/base, @ng-pi/navigation, @ng-pi/data-entry, @ng-pi/data-display, @ng-pi/feedback, @ng-pi/geo) & SSR docs site (projects/docs)
  packages:
    layout:
      - projects/base (@ng-pi/base): deps = none (theme, internal/overlay, icon, button, typography, divider, flex, grid, layout, space, splitter, loading, result)
      - projects/navigation (@ng-pi/navigation): deps = @ng-pi/base
      - projects/data-entry (@ng-pi/data-entry): deps = @ng-pi/base
      - projects/data-display (@ng-pi/data-display): deps = @ng-pi/base, @ng-pi/data-entry
      - projects/feedback (@ng-pi/feedback): deps = @ng-pi/base
      - projects/geo (@ng-pi/geo): deps = @ng-pi/base, @ng-pi/data-entry (country-select, nationality-select, phone-input)
    build_cmd: npm run build:libs
  data: static/frontend-only (no backend; local JSON or Signals)
  design_truth:
    global_tokens: projects/base/styles/theme.css
    pen_tokens_source: design/style-guide/colors.pen # canonical source for .pen root variables/themes
    component_designs: design/<category>/<component>.pen # read ONLY the matching file for the active task
    rules:
        - Code implementation: NEVER hardcode hex/px values from component .pen files; always map to semantic tokens in global_tokens.
        - New .pen files: always clone root variables/themes from pen_tokens_source; never invent new tokens.
        - NEVER read unrelated .pen files or modify any .pen file unless explicitly requested.
        - .pen showcase boards: use desktop width (>=1200px), vertical layout with fit_content height (never fixed height that clips content), and >=32px outer padding.
  sizing: 4px scale; buttons max 40px (lg 40, md 36, sm 32); standard inputs 40px; typography 4px grid with 2px step (s1 16/24 600, s2 14/20 600, s3 12/16 600; b1 16/24 400, b2 14/20 400, b3 12/16 400; c1 12/16 500, c2 10/14 400; deprecated aliases subtitle*/body*/caption* kept)
  ssr:
    enabled: true
    seo: meta tags, Title service, semantic HTML required
    hydration: provideClientHydration(); guard all DOM/window/document access with isPlatformBrowser or afterNextRender
  build: Angular CLI (@angular/build, esbuild)

stack:
  angular:
    standalone: default (omit standalone: true; no .module.ts files)
    reactivity: Signals (signal, computed, effect), OnPush, Zoneless-safe
    apis: inject() DI; input()/output()/model(); viewChild()/contentChild()
    control_flow: "@if, @for, @switch (no *ngIf/*ngFor)"
    templates: separate .ts & .html; ZERO function or getter calls in HTML (use computed)
  styling:
    ui_library: pure native nested CSS (.pi-<component> prefix + var(--pi-*) tokens) in projects/<package>/styles/<package>.css (plus projects/base/styles/theme.css); zero Tailwind dependency
    docs_tailwind_v4: CSS-first @theme inline in projects/docs/src/styles.css; utility-first; dark: via [data-theme="dark"]; mobile-first (sm:, md:, lg:)
    hosts: block-level custom hosts must use display: block
  typescript:
    strict: true (no implicit any)
    style: interface for objects; prefer readonly & ReadonlyArray<T>

conventions:
  naming:
    files: kebab-case; omit type suffixes when folder gives context (e.g. services/user.ts)
    classes: PascalCase
    interfaces: I + PascalCase (IUserProfile)
    vars_fns: camelCase
    constants_enums_types: UPPER_SNAKE_CASE
  selectors: check angular.json "prefix" (e.g. pi-); never hardcode tfe- if config differs
  exports: maintain barrel index.ts in every type folder; auto-export new files
  paths: update tsconfig.json compilerOptions.paths when adding new type folders
  styles:
    forbid: "@Component({ styles: [...] }) and component-level .scss files"
    custom_scss: global styles only; use BEM if custom SCSS is needed
  assets: place all static assets in root public/; reference via root paths (/images/..., /sprite.svg)

quality_and_workflow:
  formatting: strictly follow .editorconfig (wins on whitespace/style) + ESLint/Prettier (single quotes)
  testing: new components require a "should create" spec; run ng test --watch=false only when asked
  artifacts: create implementation_plan.md for complex changes; track progress in task.md; log gotchas here
  packages: ALWAYS use npm install -E (--save-exact)

dev_server_and_verify:
  port: 8080 (http://localhost:8080 for projects/docs & SSR)
  forbid: NEVER run npm start, ng serve, ng build, background dev servers, or browser verification unless explicitly requested
  verify_only: stop after editing files; user runs npm run build:libs && ng build docs manually after completing batches

docs_features:
  code_block: pi-docs-code-block (projects/docs/src/app/shared/code-block/) using highlight.js with ng-zorro-inspired light/dark tokens synced to [data-theme]
  routing: withPreloading(PreloadAllModules) + withViewTransitions (docs-header and docs-sidebar fixed; docs-main cross-fades with reduced-motion support)

deploy:
  target: Cloudflare Workers Static Assets (wrangler.jsonc -> ./dist/docs/browser, workers_dev: false, preview_urls: false)
  docs_output: static prerendering (angular.json docs build sets outputMode: "static" so dist/docs/browser/index.html and per-route index.html are emitted without a server runtime)
  workflow: .github/workflows/deploy-cloudflare.yml (push to master, Conventional Commit semver bump major/minor/patch, builds libs+docs, syncs dist/* versions & publishes @ng-pi/* to npmjs when NPM_TOKEN is set, commits bump [skip ci], deploys via cloudflare/wrangler-action@v4 wranglerVersion '4')
  ci_if_rule: GitHub Actions step if: conditions must read job-level env.* flags without ${{ }} rather than referencing secrets.* directly
  forbid: NEVER re-introduce Vercel configs, switch back to wrangler pages deploy, or enable outputMode server / workers_dev on docs

swarm_roles:
  note: Default to single-agent for 1-2 components; use /swarm only for 3+ independent folders. Call swarm{action:"models"} to verify IDs.
  architect:
    model: gemini-4-neon # Medium by default; use -high only for complex stateful architecture
    role: plan component APIs, tokens from design/system.pen, and non-overlapping file ownership
  builder:
    model: gemini-4-hydrogen # Medium by default; drop to gemini-4-hydrogen-low for simple presentational components
    role: implement assigned projects/{base,navigation,data-entry,data-display,feedback,geo} and projects/docs files following GEMINI.md strictly
  reviewer-fixer:
    model: gemini-4-hydrogen-low
    role: audit diffs against GEMINI.md; report issues to @builder during parallel work, only edit files after @builder posts [done]
