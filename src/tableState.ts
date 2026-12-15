export interface ColumnDef {
  id: string;
  sortable?: boolean;
  pinned?: 'left' | 'right' | false;
}

export type SortDirection = 'asc' | 'desc';

export interface SortSpec {
  column: string;
  direction: SortDirection;
}

export type Row = Record<string, unknown>;

function compareValues(a: unknown, b: unknown): number {
  if (a === b) return 0;
  if (a === null || a === undefined) return 1;
  if (b === null || b === undefined) return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b));
}

export function sortRows(rows: Row[], spec: SortSpec[], columns: ColumnDef[]): Row[] {
  const sortable = new Set(columns.filter((c) => c.sortable !== false).map((c) => c.id));
  for (const key of spec) {
    if (!sortable.has(key.column)) throw new Error(`column not sortable: ${key.column}`);
  }
  return rows
    .map((row, index) => ({ row, index }))
    .sort((a, b) => {
      for (const key of spec) {
        const cmp = compareValues(a.row[key.column], b.row[key.column]);
        if (cmp !== 0) return key.direction === 'asc' ? cmp : -cmp;
      }
      return a.index - b.index;
    })
    .map((entry) => entry.row);
}

export function orderColumns(columns: ColumnDef[]): ColumnDef[] {
  const left = columns.filter((c) => c.pinned === 'left');
  const middle = columns.filter((c) => !c.pinned);
  const right = columns.filter((c) => c.pinned === 'right');
  return [...left, ...middle, ...right];
}

export function facetCounts(rows: Row[], column: string): Array<{ value: string; count: number }> {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const key = String(row[column] ?? '');
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || a.value.localeCompare(b.value));
}

export interface GroupSummary {
  key: string;
  count: number;
  sums: Record<string, number>;
  rows: Row[];
}

export function groupRows(rows: Row[], groupColumn: string, sumColumns: string[] = []): GroupSummary[] {
  const groups = new Map<string, GroupSummary>();
  for (const row of rows) {
    const key = String(row[groupColumn] ?? '');
    const group = groups.get(key) ?? { key, count: 0, sums: {}, rows: [] };
    group.count += 1;
    group.rows.push(row);
    for (const col of sumColumns) {
      const v = row[col];
      if (typeof v === 'number') group.sums[col] = (group.sums[col] ?? 0) + v;
    }
    groups.set(key, group);
  }
  return [...groups.values()].sort((a, b) => a.key.localeCompare(b.key));
}

export function filterRows(rows: Row[], filters: Record<string, unknown>): Row[] {
  return rows.filter((row) =>
    Object.entries(filters).every(([col, expected]) => {
      if (expected === undefined || expected === '') return true;
      return String(row[col] ?? '') === String(expected);
    }),
  );
}
