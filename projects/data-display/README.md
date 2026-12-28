# @ng-pi/data-display

Data display components for the `@ng-pi` Angular 21+ UI library.

## Installation

```bash
npm install -E @ng-pi/data-display @ng-pi/base @ng-pi/data-entry
```

## Styles

Import the base theme tokens and data-display stylesheet in your global `styles.css`:

```css
@import '@ng-pi/base/styles/theme.css';
@import '@ng-pi/data-display/styles/data-display.css';
```

## Exports

- **Root (`@ng-pi/data-display`)**: `PI_DATA_DISPLAY_VERSION`
- **Entry points (`@ng-pi/data-display/<name>`)**:
  - `avatar`
  - `badge`
  - `card` (`PiCard`)
  - `collapse`
  - `descriptions`
  - `pagination`
  - `popover`
  - `segmented`
  - `table`
  - `tag`
  - `timeline`
  - `tooltip`
  - `tree`
  - `tree-svg`

## Usage

```ts
import { Component } from '@angular/core';
import { PiCard } from '@ng-pi/data-display/card';

@Component({
  selector: 'app-example',
  imports: [PiCard],
  template: `
    <pi-card title="Summary">
      <p>Card content</p>
    </pi-card>
  `,
})
export class ExampleComponent {}
```

## Links

- Documentation: [https://ng-pi.tfe.id.vn](https://ng-pi.tfe.id.vn)
- Agent Skills: `npx skills add thanhtung1010/ng-pi-skills`
