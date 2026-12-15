# ui-table-state

Headless data-table state engine supporting multi-column stable sorting, column pinning order, facet counts, grouping aggregates, and filters. Built with TypeScript for design systems, layouts, charts, and UI interaction, it runs locally in the browser and its test suite is fully testable offline.

## Problem

Data grids need predictable state logic separate from rendering. This engine sorts stably by multiple keys, orders pinned columns, and computes facets and group sums as pure functions.

## Quickstart

1. Install:

```bash
npm install
```

2. Use it:

```ts
import { sortRows, groupRows } from 'ui-table-state';

const sorted = sortRows(rows, [{ column: 'score', direction: 'desc' }], columns);
```

3. Run checks:

```bash
npm run lint && npm test && npm run build
```

## Architecture

Sorting is index-stable with nulls last and numeric awareness; non-sortable columns throw. `orderColumns` emits left-pinned, free, right-pinned. Groups carry count, row lists, and per-column numeric sums.

## Usage

```ts
import { facetCounts } from 'ui-table-state';

console.log(facetCounts(rows, 'team'));
```

## License

Apache-2.0. See [LICENSE](LICENSE).
