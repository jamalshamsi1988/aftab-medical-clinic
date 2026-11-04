import { isSupabaseConfigured } from './env';
import { demoDb } from './demo/store';
import { createAnonClient, createSessionClient } from './supabase/server';

function supabaseAdapter(client) {
  return {
    async select(table, options = {}) {
      const {
        columns = '*',
        match = {},
        in: inFilters = {},
        after,
        before,
        order = 'created_at',
        asc = false,
        limit,
      } = options;
      let query = client.from(table).select(columns);
      for (const [key, value] of Object.entries(match)) {
        if (value === undefined) continue;
        query = value === null ? query.is(key, null) : query.eq(key, value);
      }
      for (const [key, values] of Object.entries(inFilters)) {
        if (!Array.isArray(values) || values.length === 0) continue;
        query = query.in(key, values);
      }
      if (after) query = query.gte(after.column, after.value);
      if (before) query = query.lt(before.column, before.value);
      if (order) query = query.order(order, { ascending: asc, nullsFirst: false });
      if (limit) query = query.limit(limit);
      const { data, error } = await query;
      if (error) throw new Error(`خطای پایگاه داده (${table}): ${error.message}`);
      return data || [];
    },

    async insert(table, values) {
      const payload = Array.isArray(values) ? values : [values];
      const { data, error } = await client.from(table).insert(payload).select();
      if (error) throw new Error(`خطای ثبت (${table}): ${error.message}`);
      return Array.isArray(values) ? data : data?.[0];
    },

    async update(table, id, patch) {
      const { data, error } = await client
        .from(table)
        .update({ ...patch, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select();
      if (error) throw new Error(`خطای ویرایش (${table}): ${error.message}`);
      return data?.[0];
    },

    async remove(table, id) {
      const { error } = await client.from(table).delete().eq('id', id);
      if (error) throw new Error(`خطای حذف (${table}): ${error.message}`);
      return true;
    },

    async removeWhere(table, match = {}) {
      let query = client.from(table).delete();
      for (const [key, value] of Object.entries(match)) {
        if (value === undefined) continue;
        query = value === null ? query.is(key, null) : query.eq(key, value);
      }
      const { error } = await query;
      if (error) throw new Error(`خطای حذف (${table}): ${error.message}`);
      return true;
    },
  };
}

/** دسترسی عمومی (ناشناس) — RLS فقط داده‌های منتشرشده را برمی‌گرداند */
export async function getPublicDb() {
  if (!isSupabaseConfigured) return demoDb;
  return supabaseAdapter(createAnonClient());
}

/** دسترسی کارکنان — با نشست کاربر و اعمال RLS */
export async function getStaffDb() {
  if (!isSupabaseConfigured) return demoDb;
  const client = await createSessionClient();
  return supabaseAdapter(client);
}
