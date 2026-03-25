// Vercel KV abstraction - works with @vercel/kv in production
// Falls back to in-memory store for local dev (won't persist across restarts)

let kvClient: any = null;

async function getKV() {
  if (kvClient) return kvClient;
  try {
    const { kv } = await import('@vercel/kv');
    kvClient = kv;
    return kv;
  } catch {
    return null;
  }
}

// In-memory fallback (for local dev only)
const memStore: Record<string, any> = {};

export async function kvGet(key: string) {
  const kv = await getKV();
  if (kv) return await kv.get(key);
  return memStore[key] ?? null;
}

export async function kvSet(key: string, value: any, exSeconds = 86400) {
  const kv = await getKV();
  if (kv) return await kv.set(key, value, { ex: exSeconds });
  memStore[key] = value;
  return 'OK';
}

export async function kvDel(key: string) {
  const kv = await getKV();
  if (kv) return await kv.del(key);
  delete memStore[key];
  return 1;
}
