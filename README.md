# Pi UI (`@pi/*`)

A zoneless, SSR-ready **Angular v22+** component library split into 6 focused packages, built with Signals, `OnPush` change detection, `@angular/aria` accessibility primitives, and pure CSS (`pi-*` class names + CSS custom properties) with zero Tailwind dependency inside the libraries.

- **Live Documentation:** [https://pi.tfe.id.vn](https://pi.tfe.id.vn)

## Packages

| Package | Peer Dependencies | Highlights |
| --- | --- | --- |
| `@pi/base` | `@angular/core`, `@angular/common`, `rxjs` | Theme (`Modern` / `Pixel`, light / dark / system), Icon, Button, Typography (`4px` grid), Divider, Flex, Grid, Layout, Space, Splitter, Loading, Result |
| `@pi/navigation` | `@pi/base` | Menu, Tabs, Dropdown, Breadcrumb, Anchor, Affix, Page Header, Back Top |
| `@pi/data-entry` | `@pi/base`, `@angular/forms` | Input, Input Number, Textarea, Select, Checkbox, Radio, Switch, Slider, Rate, Date Picker, Time Picker, Color Picker, Upload, Form, Steps, Transfer, Editor |
| `@pi/data-display` | `@pi/base`, `@pi/data-entry`, `@angular/forms` | Table, Pagination, Tree, Tree SVG, Card, Collapse, Descriptions, Segmented, Carousel, Calendar, Timeline, Statistic, Tag, Badge, Avatar, List, Empty |
| `@pi/feedback` | `@pi/base` | Alert, Dialog, Drawer, Popconfirm, Popover, Tooltip, Message, Notification |
| `@pi/geo` | `@pi/base`, `@pi/data-entry`, `google-libphonenumber` | Country Select, Nationality Select, Phone Input, Address Input, Vietnam 3-tier → 2-tier Address Converter (`providePiGeo`) |

## Styling & Design System

Each library package ships pure nested CSS built on semantic tokens defined in `projects/base/styles/theme.css`:

```css
/* src/styles.css */
@import '@pi/base/styles/theme.css';
@import '@pi/base/styles/base.css';

/* Import only the category stylesheets your app uses */
@import '@pi/navigation/styles/navigation.css';
@import '@pi/data-entry/styles/data-entry.css';
@import '@pi/data-display/styles/data-display.css';
@import '@pi/feedback/styles/feedback.css';
@import '@pi/geo/styles/geo.css';
```

### Typography Scale (`4px` Grid)

All `@pi/base/typography` variants follow the `4px` base unit (`2px` step):

| Group | Variant | Font Size / Line Height | Weight |
| --- | --- | --- | --- |
| Subtitle | `s1` / `s2` / `s3` | `16px / 24px` · `14px / 20px` · `12px / 16px` | `600` |
| Body | `b1` / `b2` / `b3` | `16px / 24px` · `14px / 20px` · `12px / 16px` | `400` |
| Caption | `c1` / `c2` | `12px / 16px` · `10px / 14px` | `500` / `400` |

Deprecated legacy variant names (`subtitle1` → `s1`, `subtitle2` → `s2`, `body1` → `b1`, `body2` → `b2`, `caption1` → `c1`, `caption2` → `c2`) remain mapped for backwards compatibility.

## `@pi/geo` Setup

Countries/nationalities (~249 ISO-3166-1 entries) and Vietnam administrative datasets load lazily on demand in the browser via `providePiGeo`:

```ts
import { providePiGeo } from '@pi/geo';

export const appConfig = {
    providers: [
        providePiGeo({
            countriesUrl: '/geo/countries.json',
            vnNewUrl: '/geo/vn-new-2tier.json',
            vnOldUrl: '/geo/vn-old-3tier.json',
            vnMappingUrl: '/geo/vn-3to2-mapping.json',
        }),
    ],
};
```

## Development Scripts

```bash
# Start local docs dev server (http://localhost:8080)
npm start

# Build all 6 @pi/* libraries (dist/{base,navigation,data-entry,data-display,feedback,geo})
npm run build:libs

# Generate sitemap and static-prerender the docs app (dist/docs/browser)
npm run build:docs

# Full build
npm run build
```

## Automated Releases & Deployment

Pushes to `master` (excluding `[skip ci]` commits) trigger `.github/workflows/deploy-cloudflare.yml`:

1. **Conventional Commit Version Bump** — scans commits since the last release commit:
   - `BREAKING CHANGE`, `<type>!:` or `[major]` → `major`
   - `feat:` or `[minor]` → `minor`
   - Default → `patch`
2. **Build** — runs `npm run build:libs && npm run build:docs`.
3. **Sync & Publish** — writes the bumped version (and internal `@pi/*` peer/dependency ranges) into all 6 `dist/*` packages and publishes via `npm publish --access public` when `NPM_TOKEN` is configured.
4. **Deploy** — commits the version bump (`[skip ci]`) and deploys `dist/docs/browser` to Cloudflare Workers Static Assets (`wrangler.jsonc`).
