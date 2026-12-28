# ng-pi (`@ng-pi/*`)

A zoneless, SSR-ready **Angular v22+** component library consisting of 18 `@ng-pi/*` packages — 6 core category packages, 11 standalone single-component packages, and `@ng-pi/signal` — built with Signals, `OnPush` change detection, `@angular/aria` accessibility primitives, and pure CSS (`pi-*` class names + CSS custom properties) with zero Tailwind dependency inside the libraries.

- **Repository:** [https://github.com/thanhtung1010/ng-pi](https://github.com/thanhtung1010/ng-pi)
- **Live Documentation:** [https://ng-pi.tfe.id.vn](https://ng-pi.tfe.id.vn)

## Packages

| Package | Peer Dependencies | Highlights |
| --- | --- | --- |
| `@ng-pi/base` | `@angular/core`, `@angular/common`, `rxjs` | Theme (`Modern` / `Pixel`, light / dark / system), Icon, Button, Typography (`4px` grid), Divider, Flex, Grid, Layout, Space, Splitter, Loading, Result |
| `@ng-pi/navigation` | `@ng-pi/base` | Menu, Tabs, Dropdown, Breadcrumb, Anchor, Context Menu, Page Header, Float Button |
| `@ng-pi/data-entry` | `@ng-pi/base`, `@angular/forms` | Input, Input Number, Textarea, Select, Checkbox, Radio, Switch, Slider, Autocomplete, Cascader, Tree Select, Date Picker, Date Range Picker, Time Picker, Color Picker, Mention, Tag Input, Upload, Form, Steps |
| `@ng-pi/data-display` | `@ng-pi/base`, `@ng-pi/data-entry`, `@angular/forms` | Table, Pagination, Tree, Tree SVG, Card, Collapse, Descriptions, Segmented, Carousel, Image, Timeline, Statistic, Tag, Badge, Avatar, Popover, Tooltip |
| `@ng-pi/feedback` | `@ng-pi/base` | Alert, Drawer, Modal, Message, Notification, Progress |
| `@ng-pi/geo` | `@ng-pi/base`, `@ng-pi/data-entry`, `google-libphonenumber` | Country Select, Nationality Select, Phone Input, Address Input, Vietnam 3-tier → 2-tier Address Converter (`providePiGeo`) |
| `@ng-pi/command` | `@ng-pi/base` | Command Palette (`⌘K`) |
| `@ng-pi/editor` | `@ng-pi/base`, `@ng-pi/data-entry`, `@angular/aria`, `@angular/forms` | Rich Text Editor (HTML/JSON + built-in HTML sanitizer) |
| `@ng-pi/otp-input` | `@ng-pi/base`, `@ng-pi/data-entry`, `@angular/forms` | One-Time Passcode (OTP) Input |
| `@ng-pi/rate` | `@ng-pi/base`, `@ng-pi/data-entry`, `@angular/forms` | Star Rating Input |
| `@ng-pi/transfer` | `@ng-pi/base`, `@ng-pi/data-entry`, `@angular/forms` | Dual-List Transfer Selector |
| `@ng-pi/qr` | `@ng-pi/base` | Zero-dependency ISO/IEC 18004 QR Code (SVG/PNG) |
| `@ng-pi/calendar` | `@ng-pi/base` | Full-Size Month/Year Calendar |
| `@ng-pi/schedule` | `@ng-pi/base` | Day/Week/Month Event Schedule Timeline |
| `@ng-pi/tour` | `@ng-pi/base` | Guided Step-by-Step Product Tour |
| `@ng-pi/watermark` | `@ng-pi/base` | Tiled Watermark Overlay |
| `@ng-pi/calculator` | `@ng-pi/base`, `@ng-pi/data-entry`, `@ng-pi/data-display`, `@ng-pi/feedback` | Arbitrary-Precision BigInt Pi Calculator (Machin Web Worker) |
| `@ng-pi/signal` | `@angular/core` | Signal-first reactive `arraySignal` (`@ng-pi/signal/array`) & `objectSignal` (`@ng-pi/signal/object`) state utilities |

## Styling & Design System

Each library package ships pure nested CSS built on semantic tokens defined in `projects/base/styles/theme.css`:

```css
/* src/styles.css */
@import '@ng-pi/base/styles/theme.css';
@import '@ng-pi/base/styles/base.css';

/* Import only the category stylesheets your app uses */
@import '@ng-pi/navigation/styles/navigation.css';
@import '@ng-pi/data-entry/styles/data-entry.css';
@import '@ng-pi/data-display/styles/data-display.css';
@import '@ng-pi/feedback/styles/feedback.css';
@import '@ng-pi/geo/styles/geo.css';

/* Standalone package stylesheets (import only what you install; @ng-pi/signal has no CSS) */
@import '@ng-pi/command/command.css';
@import '@ng-pi/editor/editor.css';
@import '@ng-pi/otp-input/otp-input.css';
@import '@ng-pi/rate/rate.css';
@import '@ng-pi/transfer/transfer.css';
@import '@ng-pi/qr/qr.css';
@import '@ng-pi/calendar/calendar.css';
@import '@ng-pi/schedule/schedule.css';
@import '@ng-pi/tour/tour.css';
@import '@ng-pi/watermark/watermark.css';
@import '@ng-pi/calculator/calculator.css';
```

### Typography Scale (`4px` Grid)

All `@ng-pi/base/typography` variants follow the `4px` base unit (`2px` step):

| Group | Variant | Font Size / Line Height | Weight |
| --- | --- | --- | --- |
| Subtitle | `s1` / `s2` / `s3` | `16px / 24px` · `14px / 20px` · `12px / 16px` | `600` |
| Body | `b1` / `b2` / `b3` | `16px / 24px` · `14px / 20px` · `12px / 16px` | `400` |
| Caption | `c1` / `c2` | `12px / 16px` · `10px / 14px` | `500` / `400` |

Deprecated legacy variant names (`subtitle1` → `s1`, `subtitle2` → `s2`, `body1` → `b1`, `body2` → `b2`, `caption1` → `c1`, `caption2` → `c2`) remain mapped for backwards compatibility.

## `@ng-pi/geo` Setup

Countries/nationalities (~249 ISO-316-1 entries) and Vietnam administrative datasets load lazily on demand in the browser via `providePiGeo`:

```ts
import { providePiGeo } from '@ng-pi/geo';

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
# Clone the repository
git clone https://github.com/thanhtung1010/ng-pi.git
cd ng-pi

# Start local docs dev server (http://localhost:8080)
npm start

# Build all 18 @ng-pi/* libraries (core, standalone, and signal packages)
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
3. **Sync & Publish** — writes the bumped version (and internal `@ng-pi/*` peer/dependency ranges) into all 18 `dist/*` packages and publishes via `npm publish --access public` when `NPM_TOKEN` is configured.
4. **Deploy** — commits the version bump (`[skip ci]`) and deploys `dist/docs/browser` to Cloudflare Workers Static Assets (`wrangler.jsonc`).
