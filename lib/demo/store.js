import { createSeedData } from './seed';

const clone = (value) => (value === undefined ? value : JSON.parse(JSON.stringify(value)));

export function getDemoStore() {
  if (!globalThis.__hamvatanDemoStore) {
    globalThis.__hamvatanDemoStore = createSeedData();
  }
  return globalThis.__hamvatanDemoStore;
}

function applyFilters(rows, { match, in: inFilters, after, before }) {
  let result = rows;
  if (match) {
    const entries = Object.entries(match).filter(([, v]) => v !== undefined);
    if (entries.length) {
      result = result.filter((row) =>
        entries.every(([key, value]) => (value === null ? row[key] === null || row[key] === undefined : row[key] === value)),
      );
    }
  }
  if (inFilters) {
    for (const [key, values] of Object.entries(inFilters)) {
      if (!Array.isArray(values) || values.length === 0) continue;
      result = result.filter((row) => values.includes(row[key]));
    }
  }
  if (after) result = result.filter((row) => String(row.__sortTime || row.slot_start || row.created_at || '') >= after);
  if (before) result = result.filter((row) => String(row.__sortTime || row.slot_start || row.created_at || '') < before);
  return result;
}

export const demoDb = {
  async select(table, options = {}) {
    const store = getDemoStore();
    const rows = store[table];
    if (!rows) throw new Error(`جدول ناشناخته: ${table}`);
    let result = applyFilters(rows, options);
    const order = options.order || 'created_at';
    const asc = Boolean(options.asc);
    result = [...result].sort((a, b) => {
      const av = a[order] ?? '';
      const bv = b[order] ?? '';
      if (av === bv) return 0;
      return (asc ? 1 : -1) * (av > bv ? 1 : -1);
    });
    if (options.limit) result = result.slice(0, options.limit);
    const cloned = clone(result);
    if (options.columns && options.columns !== '*') {
      const keys = options.columns.split(',').map((k) => k.trim()).filter(Boolean);
      return cloned.map((row) => Object.fromEntries(keys.map((k) => [k, row[k]])));
    }
    return cloned;
  },

  async insert(table, values) {
    const store = getDemoStore();
    const rows = store[table];
    if (!rows) throw new Error(`جدول ناشناخته: ${table}`);
    const list = Array.isArray(values) ? values : [values];
    const createdAt = new Date().toISOString();
    const created = list.map((item) => {
      const row = {
        id: globalThis.crypto.randomUUID(),
        created_at: createdAt,
        updated_at: createdAt,
        ...item,
      };
      for (const [key, value] of Object.entries(row)) {
        if (value === undefined) delete row[key];
      }
      rows.push(row);
      return clone(row);
    });
    return Array.isArray(values) ? created : created[0];
  },

  async update(table, id, patch) {
    const store = getDemoStore();
    const rows = store[table];
    if (!rows) throw new Error(`جدول ناشناخته: ${table}`);
    const index = rows.findIndex((r) => r.id === id);
    if (index === -1) throw new Error('رکورد یافت نشد');
    rows[index] = { ...rows[index], ...patch, updated_at: new Date().toISOString() };
    return clone(rows[index]);
  },

  async remove(table, id) {
    const store = getDemoStore();
    const rows = store[table];
    if (!rows) throw new Error(`جدول ناشناخته: ${table}`);
    const index = rows.findIndex((r) => r.id === id);
    if (index === -1) throw new Error('رکورد یافت نشد');
    rows.splice(index, 1);
    return true;
  },

  async removeWhere(table, match = {}) {
    const store = getDemoStore();
    const rows = store[table];
    if (!rows) throw new Error(`جدول ناشناخته: ${table}`);
    const kept = rows.filter(
      (row) =>
        !Object.entries(match).every(([key, value]) =>
          value === null ? row[key] === null || row[key] === undefined : row[key] === value,
        ),
    );
    store[table] = kept;
    return true;
  },
};
