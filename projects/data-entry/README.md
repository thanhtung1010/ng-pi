# @ng-pi/data-entry

Data entry and form control components for the `@ng-pi` Angular 21+ UI library.

## Installation

```bash
npm install -E @ng-pi/data-entry @ng-pi/base
```

## Styles

Import the base theme tokens and data-entry stylesheet in your global `styles.css`:

```css
@import '@ng-pi/base/styles/theme.css';
@import '@ng-pi/data-entry/styles/data-entry.css';
```

## Exports

- **Root (`@ng-pi/data-entry`)**: `PI_DATA_ENTRY_VERSION`
- **Entry points (`@ng-pi/data-entry/<name>`)**:
  - `checkbox`
  - `date-picker`
  - `editor`
  - `form`
  - `input` (`PiInput`)
  - `input-number`
  - `radio`
  - `select`
  - `steps`
  - `switch`
  - `textarea`
  - `time-picker`
  - `upload`

## Usage

```ts
import { Component } from '@angular/core';
import { PiInput } from '@ng-pi/data-entry/input';

@Component({
  selector: 'app-example',
  imports: [PiInput],
  template: `<input pi-input placeholder="Enter your name" />`,
})
export class ExampleComponent {}
```

## Links

- Documentation: [https://ng-pi.tfe.id.vn](https://ng-pi.tfe.id.vn)
- Agent Skills: `npx skills add thanhtung1010/ng-pi-skills`
