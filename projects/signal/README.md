# @ng-pi/signal

Signal-first reactive array and object state utilities for Angular 21+ (`@ng-pi`).

## Installation

```bash
npm install -E @ng-pi/signal
```

## Entry Points

- **Root (`@ng-pi/signal`)**: `PI_SIGNAL_VERSION`, `arraySignal`, `objectSignal`, `ArraySignal`, `ObjectSignal`
- **Array (`@ng-pi/signal/array`)**: `arraySignal`, `ArraySignal`
- **Object (`@ng-pi/signal/object`)**: `objectSignal`, `ObjectSignal`

## Usage

### `arraySignal`

```ts
import { arraySignal } from '@ng-pi/signal/array';

const todos = arraySignal([{ id: 1, title: 'Learn Signals', done: false }]);
const completed = todos.filter((item) => item.done);

todos.push({ id: 2, title: 'Build with @ng-pi/signal', done: true });
```

### `objectSignal`

```ts
import { objectSignal } from '@ng-pi/signal/object';

const user = objectSignal({ name: 'Ada', role: 'Admin', active: true });
const name = user.select('name');

user.patch({ active: false });
user.updateKey('role', (prev) => `${prev} (Lead)`);
```

## Links

- Documentation: [https://ng-pi.tfe.id.vn](https://ng-pi.tfe.id.vn)
- Agent Skills: `npx skills add thanhtung1010/ng-pi-skills`
