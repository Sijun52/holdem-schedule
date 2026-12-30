// 대회 일정과 블라인드 스트럭처를 모아 catalog.json을 만든다: node collect.mjs
// APT와 ASPT는 주최사 공개 페이지에서 받고, 나머지는 manual.mjs의 값을 쓴다.
// 한 곳이 실패하면 그 대회는 지난번 값을 그대로 둔다. 상대 서버에 부담을 주지 않게 두 개씩, 쉬어 가며 받는다.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { aptNames, aspt, manual } from './manual.mjs';
import { check } from './check.mjs';

const OUT = new URL('catalog.json', import.meta.url); const now = new Date(); const day = now.toLocaleDateString('sv-SE');
const old = existsSync(OUT) ? JSON.parse(readFileSync(OUT, 'utf8')) : { series: [], levels: [] };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// 만드는 중에는 HM_CACHE=폴더 로 받은 페이지를 다시 쓴다.
const CACHE = process.env.HM_CACHE; if (CACHE) mkdirSync(CACHE, { recursive: true });
async function get(url, json) {
  const f = CACHE && `${CACHE}/${createHash('md5').update(url).digest('hex')}`; if (f && existsSync(f)) { const t = readFileSync(f, 'utf8'); return json ? JSON.parse(t) : t; }
  const t = await load(url); if (f) writeFileSync(f, t); return json ? JSON.parse(t) : t;
}
async function load(url) {
  for (let i = 0; ; i++) {
    try { const r = await fetch(url, { headers: { 'user-agent': 'tournament-schedule-reader/1.0' }, signal: AbortSignal.timeout(20000) }); if (!r.ok) throw new Error(`HTTP ${r.status}`); return await r.text(); }
    catch (e) { if (i >= 2) throw new Error(`${url}: ${e.message}`); await wait(1500 * (i + 1)); }
  }
}
async function each(list, fn) { const out = []; let i = 0; await Promise.all([0, 1].map(async () => { while (i < list.length) { const k = i++; out[k] = await fn(list[k]); if (!CACHE) await wait(200); } })); return out; }

/* ---------- APT (SvelteKit 자료 형식: 번호로 서로를 가리키는 배열) ---------- */
const APT = 'https://www.theasianpokertour.com';
function unflat(d) {
  const seen = {};
  const at = (i) => { if (i < 0) return null; if (i in seen) return seen[i]; const v = d[i];
    if (Array.isArray(v)) { if (v[0] === 'Date') return (seen[i] = v[1]); const a = (seen[i] = []); v.forEach((x) => a.push(at(x))); return a; }
    if (v && typeof v === 'object') { const o = (seen[i] = {}); for (const k in v) o[k] = at(v[k]); return o; } return (seen[i] = v); };
  return at(0);
}
const nodes = (j) => Object.assign({}, ...j.nodes.filter((n) => n?.data).map((n) => unflat(n.data)));
const hm = (iso) => iso?.slice(11, 16) || '';
const tidy = (s) => s.replace(/\s+-\s+[A-Z]{3} [\d,]+ GTD\b/, '').replace(/\s+-\s+Sponsored by [^-]+?(?=\s+-|$)/, '').replace(/\s+/g, ' ').trim();
const aptLevels = (ls) => { const r = ls.map((l) => (l.type === 2 ? [0, l.minutes || null] : [l.index, l.minutes || null, l.smallBlind, l.bigBlind, l.ante, ...(l.limit1 || l.limit2 ? [l.limit1, l.limit2, l.bringIn || 0] : [])])); while (r.at(-1)?.[0] === 0) r.pop(); return r; };
async function apt(slug) {
  const { league: g, events } = nodes(await get(`${APT}/series/${slug}/events/__data.json`, true)); const k = aptNames[slug] || {};
  const ev = await each(events.filter((e) => e.number > 0), async (e) => {
    const { event: x } = nodes(await get(`${APT}/series/${slug}/events/${e.kholdemId}/__data.json`, true)); const reg = hm(e.regEndTime);
    return { n: e.number, name: tidy(e.name), d: e.startTime.slice(0, 10), t: hm(e.startTime), ...(e.isRegisterable && reg && e.regEndTime !== e.startTime ? { reg } : {}), ...(e.isRegisterable ? { b: Number(e.buyin) + Number(e.fee) } : {}), ...(/GTD/i.test(e.name) && Number(e.prizePool) > 0 ? { gtd: Number(e.prizePool) } : {}), ...(Number(x.startingStack) > 0 ? { stack: Number(x.startingStack) } : {}), ...(e.isMainEvent ? { main: true } : {}), ...(!e.gameType || /hold'?em no limit/i.test(e.gameType) ? {} : { game: e.gameType }), levels: aptLevels(x.levels || []) };
  });
  return { id: slug, tour: 'APT', name: k.name || g.name, city: k.city || '', venue: k.venue || '', region: k.region || 'world', cur: g.currency || 'USD', start: g.startDate, end: g.endDate, src: 'theasianpokertour.com', checked: day, ...(k.foreign ? { foreign: true } : {}), events: ev };
}

/* ---------- ASPT ---------- */
const unesc = (s) => s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&#0?39;|&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
async function asptOne({ url, ...s }) {
  const html = await get(url);
  const events = [...html.matchAll(/<article class="schedule-item" data-day="([\d-]+)"[^>]*>([\s\S]*?)<\/article>/g)].map(([, d, h]) => {
    const pick = (re) => unesc(h.match(re)?.[1] || ''); const name = pick(/<h3>([\s\S]*?)<span class="flags"/) || pick(/<h3>([\s\S]*?)<\/h3>/); const b = Number(pick(/<\/small>([\s\S]*?)<\/span>/).match(/^₩([\d,]+)$/)?.[1].replace(/,/g, '') || 0); const reg = h.match(/Late Reg\s*(\d\d:\d\d)/)?.[1];
    return { n: Number(pick(/event-number">#?([^<]*)</)) || undefined, name, d, t: pick(/<time>([^<]*)</), ...(reg ? { reg } : {}), ...(b ? { b } : {}), ...(/main event/i.test(name) ? { main: true } : {}) };
  });
  if (!events.length) throw new Error(`${url}: 일정을 읽지 못했습니다`);
  return { ...s, checked: day, events };
}

const list = nodes(await get(`${APT}/series/__data.json`, true)); const found = [];
JSON.stringify(list, (k, v) => { if (v && typeof v === 'object' && v.slug && v.endDate >= day) found.push(v.slug); return v; });
const jobs = [...[...new Set(found)].map((id) => [id, () => apt(id)]), ...aspt.map((a) => [a.id, () => asptOne(a)])];
const inflate = (s) => ({ ...s, events: s.events.map(({ s: i, ...e }) => (i === undefined ? e : { ...e, levels: old.levels[i] })) });
const got = []; let failed = 0;
for (const [id, run] of jobs) {
  try {
    const s = await run(); const p = old.series.find((x) => x.id === id);
    if (!s.events.length && p?.events.length) throw new Error(`${s.name}: 있던 이벤트가 모두 사라졌습니다`);
    got.push(s); console.log(`${s.name}: 이벤트 ${s.events.length}개, 블라인드 ${s.events.filter((e) => e.levels?.length).length}개`); }
  catch (e) { failed++; const p = old.series.find((x) => x.id === id); if (p) got.push(inflate(p)); console.log(`실패, ${p ? '지난번 값을 유지' : '건너뜀'}: ${e.message}`); }
}
// 끝난 대회는 주최사 목록에서 빠져도 1년 동안 남긴다. 내 시리즈에서 계속 볼 수 있어야 한다.
const yearAgo = new Date(now - 365 * 864e5).toLocaleDateString('sv-SE'); const have = new Set([...got, ...manual].map((s) => s.id));
got.push(...old.series.filter((s) => !have.has(s.id) && s.end < day && s.end >= yearAgo).map(inflate));
// 같은 블라인드 표는 한 번만 담는다.
const levels = []; const idx = new Map();
const series = [...got, ...manual].sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : a.id < b.id ? -1 : 1)).map((s) => ({ ...s, events: s.events.map(({ levels: l, ...e }) => { if (!l?.length) return e; const k = JSON.stringify(l); if (!idx.has(k)) { idx.set(k, levels.length); levels.push(l); } return { ...e, s: idx.get(k) }; }) }));
const out = check({ v: 1, updated: now.toISOString(), series, levels });
writeFileSync(OUT, JSON.stringify(out).replace(/(\{"id":)/g, '\n$1').replace('"levels":[', '\n"levels":[') + '\n');
console.log(`catalog.json: 대회 ${series.length}개, 이벤트 ${series.reduce((n, s) => n + s.events.length, 0)}개, 블라인드 표 ${levels.length}종, ${(readFileSync(OUT).length / 1024).toFixed(0)}KB${failed ? `, 실패 ${failed}곳` : ''}`);
process.exit(failed ? 1 : 0);
