# @ng-pi/geo

Geographic, country, nationality, and international phone input components for the `@ng-pi` Angular 21+ UI library.

## Installation

```bash
npm install -E @ng-pi/geo @ng-pi/base @ng-pi/data-entry google-libphonenumber
```

## Styles

Import the base theme tokens and geo stylesheet in your global `styles.css`:

```css
@import '@ng-pi/base/styles/theme.css';
@import '@ng-pi/geo/styles/geo.css';
```

## Exports

- **Root (`@ng-pi/geo`)**: `PI_GEO_VERSION`, `PI_GEO_CONFIG`, `PiGeoDataService`, `providePiGeo`, `PI_COUNTRIES`, `findCountryByCode`, `sortCountriesWithPreferred`, `PI_VN_MAPPING_SAMPLE`, `PI_VN_NEW_SAMPLE`, `PI_VN_OLD_SAMPLE`
- **Entry points (`@ng-pi/geo/<name>`)**:
  - `address`
  - `country-select`
  - `nationality-select`
  - `phone-input` (`PiPhoneInput`)
  - `vn-address-converter`

## Usage

```ts
import { Component } from '@angular/core';
import { PiPhoneInput } from '@ng-pi/geo/phone-input';

@Component({
  selector: 'app-example',
  imports: [PiPhoneInput],
  template: `<pi-phone-input defaultCountry="VN" />`,
})
export class ExampleComponent {}
```

## Links

- Documentation: [https://ng-pi.tfe.id.vn](https://ng-pi.tfe.id.vn)
- Agent Skills: `npx skills add thanhtung1010/ng-pi-skills`
