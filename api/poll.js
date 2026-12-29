// Team poll. Keeps one vote per browser in Redis and returns the totals. No names are stored.
const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN;
const KEY = 'team-poll-2026-27', LIMIT = 5000;

const reply = (body, status = 200) => Response.json(body, {status, headers: {'cache-control': 'no-store'}});

async function redis(...command) {
  const r = await fetch(url, {method: 'POST', headers: {authorization: `Bearer ${token}`}, body: JSON.stringify(command)});
  const d = await r.json();
  if (!r.ok || d.error) throw new Error(d.error || `Redis answered ${r.status}`);
  return d.result;
}

export default {
  async fetch(request) {
    if (!url || !token) return reply({error: 'Poll storage is not connected'}, 503);
    if (request.method !== 'GET' && request.method !== 'POST') return reply({error: 'Not allowed'}, 405);
    try {
      if (request.method === 'POST') {
        const v = await request.json().catch(() => null);
        if (!v || !/^[a-f0-9]{32}$/.test(v.id) || (v.choice !== 'yes' && v.choice !== 'no')) return reply({error: 'Vote not understood'}, 400);
        const known = await redis('HEXISTS', KEY, v.id);
        if (!known && await redis('HLEN', KEY) >= LIMIT) return reply({error: 'Poll is full'}, 409);
        await redis('HSET', KEY, v.id, v.choice);
      }
      const votes = await redis('HVALS', KEY);
      return reply({yes: votes.filter(x => x === 'yes').length, no: votes.filter(x => x === 'no').length});
    } catch (e) {
      console.error(e);
      return reply({error: 'Poll storage did not answer'}, 502);
    }
  },
};
