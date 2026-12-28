# @ng-pi/base

Core theme, layout, typography, icon, and button primitives for the `@ng-pi` Angular 21+ UI library.

## Installation

```bash
npm install -E @ng-pi/base
```

## Styles

Import the core theme tokens and base stylesheet in your global `styles.css`:

```css
@import '@ng-pi/base/styles/theme.css';
@import '@ng-pi/base/styles/base.css';
```

## Exports

- **Root (`@ng-pi/base`)**: `PI_VERSION`, `PI_THEME_CONFIG`, `PiThemeService`, `providePiTheme`
- **Entry points (`@ng-pi/base/<name>`)**:
  - `button` (`PiButton`)
  - `divider`
  - `flex`
  - `grid`
  - `icon`
  - `layout`
  - `loading`
  - `result`
  - `space`
  - `splitter`
  - `typography`

## Usage

```ts
import { Component } from '@angular/core';
import { PiButton } from '@ng-pi/base/button';

@Component({
  selector: 'app-example',
  imports: [PiButton],
  template: `<button pi-button variant="primary">Save</button>`,
})
export class ExampleComponent {}
```

## Links

- Documentation: [https://ng-pi.tfe.id.vn](https://ng-pi.tfe.id.vn)
- Agent Skills: `npx skills add thanhtung1010/ng-pi-skills`
