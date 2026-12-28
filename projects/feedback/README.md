# @ng-pi/feedback

Feedback and overlay components for the `@ng-pi` Angular 21+ UI library.

## Installation

```bash
npm install -E @ng-pi/feedback @ng-pi/base
```

## Styles

Import the base theme tokens and feedback stylesheet in your global `styles.css`:

```css
@import '@ng-pi/base/styles/theme.css';
@import '@ng-pi/feedback/styles/feedback.css';
```

## Exports

- **Root (`@ng-pi/feedback`)**: `PI_FEEDBACK_VERSION`
- **Entry points (`@ng-pi/feedback/<name>`)**:
  - `alert` (`PiAlert`)
  - `drawer`
  - `message`
  - `modal`
  - `notification`
  - `progress`

## Usage

```ts
import { Component } from '@angular/core';
import { PiAlert } from '@ng-pi/feedback/alert';

@Component({
  selector: 'app-example',
  imports: [PiAlert],
  template: `<pi-alert type="info" message="Changes saved." />`,
})
export class ExampleComponent {}
```

## Links

- Documentation: [https://ng-pi.tfe.id.vn](https://ng-pi.tfe.id.vn)
- Agent Skills: `npx skills add thanhtung1010/ng-pi-skills`
