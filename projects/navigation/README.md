# @ng-pi/navigation

Navigation components for the `@ng-pi` Angular 21+ UI library.

## Installation

```bash
npm install -E @ng-pi/navigation @ng-pi/base
```

## Styles

Import the base theme tokens and navigation stylesheet in your global `styles.css`:

```css
@import '@ng-pi/base/styles/theme.css';
@import '@ng-pi/navigation/styles/navigation.css';
```

## Exports

- **Root (`@ng-pi/navigation`)**: `PI_NAVIGATION_VERSION`
- **Entry points (`@ng-pi/navigation/<name>`)**:
  - `anchor`
  - `breadcrumb`
  - `dropdown`
  - `float-button`
  - `menu`
  - `page-header`
  - `tabs` (`PiTabs`, `PiTabPane`)

## Usage

```ts
import { Component } from '@angular/core';
import { PiTabs, PiTabPane } from '@ng-pi/navigation/tabs';

@Component({
  selector: 'app-example',
  imports: [PiTabs, PiTabPane],
  template: `
    <pi-tabs>
      <pi-tab-pane label="Overview">Overview content</pi-tab-pane>
      <pi-tab-pane label="Settings">Settings content</pi-tab-pane>
    </pi-tabs>
  `,
})
export class ExampleComponent {}
```

## Links

- Documentation: [https://ng-pi.tfe.id.vn](https://ng-pi.tfe.id.vn)
- Agent Skills: `npx skills add thanhtung1010/ng-pi-skills`
