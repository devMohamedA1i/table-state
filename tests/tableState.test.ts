import { describe, expect, it } from 'vitest';
import { facetCounts, filterRows, groupRows, orderColumns, sortRows } from '../src/tableState';
import type { ColumnDef } from '../src/tableState';

const COLUMNS: ColumnDef[] = [
  { id: 'name', sortable: true },
  { id: 'team', sortable: true, pinned: 'left' },
  { id: 'score', sortable: true },
  { id: 'id', pinned: 'right' },
];
const ROWS = [
  { id: 1, name: 'Ada', team: 'red', score: 30 },
  { id: 2, name: 'Bo', team: 'blue', score: 10 },
  { id: 3, name: 'Cy', team: 'red', score: 20 },
];

describe('table state', () => {
  it('sorts multi-key stably', () => {
    const sorted = sortRows(ROWS, [
      { column: 'team', direction: 'asc' },
      { column: 'score', direction: 'desc' },
    ], COLUMNS);
    expect(sorted.map((r) => r.id)).toEqual([2, 1, 3]);
  });

  it('pins columns, facets and groups', () => {
    expect(orderColumns(COLUMNS).map((c) => c.id)).toEqual(['team', 'name', 'score', 'id']);
    expect(facetCounts(ROWS, 'team')).toEqual([
      { value: 'red', count: 2 },
      { value: 'blue', count: 1 },
    ]);
    const groups = groupRows(ROWS, 'team', ['score']);
    expect(groups.find((g) => g.key === 'red')?.sums.score).toBe(50);
    expect(filterRows(ROWS, { team: 'blue' })).toHaveLength(1);
  });
});
