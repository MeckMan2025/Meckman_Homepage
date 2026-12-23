// Tells Andrew's phone when the Jetson goes quiet. The Jetson checks in every 5 minutes
// (claude-remote: bin/job-alert checkin) and leaves two ready-made alerts, already encrypted and
// signed, so no push key is kept here. If it doesn't check in for `grace` seconds, they are sent:
// one right away and one reminder 12 hours later. A check-in cancels both.
// The key is the secret CHECKIN_KEY (npx wrangler secret put CHECKIN_KEY).
import { DurableObject } from 'cloudflare:workers';

const HOSTS = ['web.push.apple.com', 'fcm.googleapis.com', 'updates.push.services.mozilla.com'];
const REMIND = 12 * 3600e3, EXPIRES = 22 * 3600e3, RETRY = 10 * 60e3;   // the signatures last 23 hours

async function sameKey(a, b) {
  const hash = (s) => crypto.subtle.digest('SHA-256', new TextEncoder().encode(s));
  const [x, y] = await Promise.all([hash(a), hash(b)]);
  return crypto.subtle.timingSafeEqual(x, y);
}

const goodPush = (p) => {
  try { const u = new URL(p.endpoint); return u.protocol === 'https:' && !u.port && HOSTS.includes(u.hostname); }
  catch { return false; }
};

async function deliver(pushes) {
  let sent = 0;
  for (const p of pushes) {
    try {
      const body = Uint8Array.from(atob(p.body), (c) => c.charCodeAt(0));
      const r = await fetch(p.endpoint, { method: 'POST', headers: p.headers, body, redirect: 'manual' });
      console.log('push', r.status);
      if (r.ok) sent++;
    } catch (e) { console.log('push error', String(e)); }
  }
  return sent;
}

export class Watch extends DurableObject {
  async checkIn({ offline, reminder, grace }) {
    const s = this.ctx.storage, old = await s.get('state');
    await s.put('state', { last: Date.now(), offline, reminder, stage: 0, sent: 0 });
    await s.setAlarm(Date.now() + grace * 1000);
    return { ok: true, down_since: old && old.sent ? old.last : null };
  }
  async status() {
    const st = await this.ctx.storage.get('state');
    return { last: st?.last ?? null, alerts_sent: st?.sent ?? 0, next_check: await this.ctx.storage.getAlarm() };
  }
  async alarm() {
    const s = this.ctx.storage, st = await s.get('state');
    if (!st || st.stage > 1 || Date.now() - st.last > EXPIRES) return;
    const sent = await deliver(st.stage ? st.reminder : st.offline);
    const now = await s.get('state');
    if (now.last !== st.last) return;            // it checked in while this was sending
    if (!sent) { await s.setAlarm(Date.now() + RETRY); return; }
    st.sent++; st.stage++;
    await s.put('state', st);
    if (st.stage === 1) await s.setAlarm(Date.now() + REMIND);
  }
}

export default {
  async fetch(request, env) {
    if (new URL(request.url).pathname !== '/api/checkin') return env.ASSETS.fetch(request);
    const reply = (body, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });
    const key = (request.headers.get('Authorization') || '').replace(/^Bearer /, '');
    if (!env.CHECKIN_KEY || !(await sameKey(key, env.CHECKIN_KEY))) return reply({ error: 'wrong key' }, 401);
    const watch = env.WATCH.get(env.WATCH.idFromName('jetson'));
    if (request.method === 'GET') return reply(await watch.status());
    if (request.method !== 'POST') return reply({ error: 'method' }, 405);
    let b;
    try { b = await request.json(); } catch { return reply({ error: 'bad json' }, 400); }
    const good = (l) => Array.isArray(l) && l.length > 0 && l.length <= 10 && l.every(goodPush);
    if (!good(b.offline) || !good(b.reminder) || !(b.grace >= 30 && b.grace <= 86400)) return reply({ error: 'bad check-in' }, 400);
    return reply(await watch.checkIn({ offline: b.offline, reminder: b.reminder, grace: b.grace }));
  },
};
