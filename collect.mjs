// 대회 일정과 블라인드 스트럭처를 모아 catalog.json을 만든다: node collect.mjs
// APT, ASPT, QPC, APL은 주최사 공개 페이지에서 받고, 나머지는 manual.mjs의 값을 쓴다.
// 한 곳이 실패하면 그 대회는 지난번 값을 그대로 둔다. 상대 서버에 부담을 주지 않게 두 개씩, 쉬어 가며 받는다.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { apls, aptNames, aspt, manual } from './manual.mjs';
import { check } from './check.mjs';
import { place } from './places.mjs';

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

/* ---------- QPC (quadspoker.vn) ---------- */
const QPC = 'https://quadspoker.vn/ko/series';
const ent = (s) => unesc(s.replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n)));
const chip = (t) => { const m = t.match(/^([\d.,]+)\s*([KM]?)$/i); return m ? Math.round(+m[1].replace(/,/g, '') * ({ K: 1e3, M: 1e6 }[m[2].toUpperCase()] || 1)) : 0; };
const later = /\bday [2-9]|\bfinal\b/i; // 이어지는 날은 바이인을 새로 내지 않는다
async function qpc(s) {
  const html = await get(`${QPC}/${s.id}`); const cards = []; let d = '';
  for (const m of html.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>|<div data-tour\s([\s\S]*?)>\s*<a [^>]*href="([^"]+)"[\s\S]*?<h3[^>]*>([\s\S]*?)<\/h3>/g)) {
    if (m[1] !== undefined) { const x = ent(m[1]).match(/^(\d+)월 (\d+)일$/); if (x) d = `${s.start.slice(0, 4)}-${x[1].padStart(2, '0')}-${x[2].padStart(2, '0')}`; continue; }
    const n = m[4].match(/#(\d+)\s*<\/span>/); cards.push({ n: n ? +n[1] : undefined, name: ent(m[4].replace(/<span[\s\S]*?<\/span>/, '')), d, b: +(m[2].match(/data-buyin="(\d+)"/)?.[1] || 0), url: new URL(m[3], QPC).href });
  }
  const events = await each(cards.filter((c) => c.d && c.name), async ({ url, b, ...c }) => {
    const h = await get(url); const f = Object.fromEntries([...h.matchAll(/<dt[^>]*>([\s\S]*?)<\/dt>\s*<dd[^>]*>([\s\S]*?)<\/dd>/g)].map((m) => [ent(m[1]), m[2]]));
    const t = ent(f['시작 시간'] || '').match(/^\d\d:\d\d$/)?.[0]; const reg = ent(f['등록 마감'] || '').match(/\d\d:\d\d/)?.[0]; const gtd = +(f.GTD?.match(/data-cur-amt="(\d+)"/)?.[1] || 0); const stack = chip(ent(f['시작 스택'] || ''));
    const levels = [...h.matchAll(/<tr[^>]*data-lvl="[^"]*"[^>]*data-n="(\d+)"[^>]*>([\s\S]*?)<\/tr>/g)].map(([, n, r]) => { const x = ent(r.replace(/<\/td>/g, ' ')); const min = +(x.match(/(\d+)\s*분/)?.[1] || 0) || null; if (+n === 0) return [0, min]; const v = [...r.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((y) => ent(y[1])).at(-1).split('/').map((y) => chip(y.trim())); return [+n, min, v[0], v[1] || 0, v[2] || 0]; });
    while (levels.at(-1)?.[0] === 0) levels.pop();
    return { ...c, ...(t ? { t } : {}), ...(reg ? { reg } : {}), ...(b && !later.test(c.name) ? { b } : {}), ...(gtd ? { gtd } : {}), ...(stack ? { stack } : {}), ...(/^main event/i.test(c.name) ? { main: true } : {}), levels };
  });
  return { ...s, checked: day, events };
}

/* ---------- APL (acepokerleague.com) ---------- */
const APL = 'https://acepokerleague.com'; const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
async function apl({ no, ...s }) {
  const html = await get(`${APL}/event/?series_id=${no}`); const when = (t) => { const m = t.match(/(\w{3}) (\d+), (\d\d:\d\d)/); return m && { d: `${s.start.slice(0, 4)}-${String(MON.indexOf(m[1]) + 1).padStart(2, '0')}-${m[2].padStart(2, '0')}`, t: m[3] }; };
  const cards = [...html.matchAll(/event-detail\?event_id=(\d+)" class="event-link">([\s\S]*?)<\/a>/g)].map(([, id, h]) => { const name = unesc(h.match(/<h4[^>]*>([\s\S]*?)<\/h4>/)?.[1] || ''); const x = unesc(h.replace(/<h4[\s\S]*?<\/h4>/, ' ').replace(/</g, ' <')); return { id, n: +(name.match(/^#(\d+) /)?.[1] || 0), name: name.replace(/^#\S+ /, '').replace(/^APL SEOUL /, '').replace(/ Sponsored by .*$/, ''), at: when(x.match(/Start Time:\s*(\w{3} \d+, \d\d:\d\d)/)?.[1] || ''), tk: +(x.match(/Buy-In:\s*(\d+) Tickets?/)?.[1] || 0), gtd: +(x.match(/Prize:\s*([\d,]+)/)?.[1].replace(/,/g, '') || 0) }; });
  // 번호가 없는 새틀라이트와 단체전은 뺀다.
  const events = await each(cards.filter((c) => c.n && c.at), async ({ id, at, tk, gtd, ...c }) => {
    const x = unesc((await get(`${APL}/event-detail?event_id=${id}`)).replace(/</g, ' <')); const h = await get(`${APL}/event-blind/?event_id=${id}`);
    const reg = when(x.match(/Late Reg:\s*(\w{3} \d+, \d\d:\d\d)/)?.[1] || ''); const rl = +(x.match(/Late Reg Level\s*(\d+)/)?.[1] || 0); const stack = +(x.match(/Starting Stack\s*([\d,]+)/)?.[1].replace(/,/g, '') || 0); const day2 = later.test(c.name);
    const levels = [...h.matchAll(/<tr([^>]*)>([\s\S]*?)<\/tr>/g)].flatMap(([, a, r]) => { const lv = +(a.match(/data-level="(\d+)"/)?.[1] || 0); const v = [...r.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/g)].map((y) => unesc(y[1])); const num = (t) => +t.replace(/,/g, '');
      if (lv && v.length === 4) { const [sb, bb] = v[1].split('/').map((t) => num(t.trim())); return [[lv, parseInt(v[3], 10) || null, sb, bb, num(v[2]) || 0]]; } const b = v.join(' ').match(/break\s*(\d+)?/i); return b ? [[0, +b[1] || null]] : []; });
    while (levels.at(-1)?.[0] === 0) levels.pop();
    return { ...c, ...at, ...(!day2 && reg?.d === at.d ? { reg: reg.t } : {}), ...(!day2 && rl ? { rl } : {}), ...(!day2 && tk ? { bt: `티켓 ${tk}장` } : {}), ...(gtd ? { gtd } : {}), ...(!day2 && stack ? { stack } : {}), ...(/^main event/i.test(c.name) ? { main: true } : {}), levels };
  });
  return { ...s, checked: day, events };
}

const list = nodes(await get(`${APT}/series/__data.json`, true)); const found = [];
JSON.stringify(list, (k, v) => { if (v && typeof v === 'object' && v.slug && v.endDate >= day) found.push(v.slug); return v; });
const jobs = [...[...new Set(found)].map((id) => [id, () => apt(id)]), ...aspt.map((a) => [a.id, () => asptOne(a)])];
// QPC는 시즌 페이지가 열린 뒤에만 받는다. 끝난 시즌은 한 번 받은 것을 계속 쓴다.
const open = new Set([...(await get(QPC).catch(() => '')).matchAll(/series\/(qpc-[a-z]+-\d{4})"/g)].map((m) => m[1]));
for (const s of manual.filter((x) => x.tour === 'QPC')) if (old.series.find((x) => x.id === s.id)?.events.length ? s.end < day || open.has(s.id) : open.has(s.id)) jobs.push([s.id, async () => (s.end < day && old.series.find((x) => x.id === s.id)?.events.length ? inflate(old.series.find((x) => x.id === s.id)) : qpc(s))]);
const inflate = (s) => ({ ...s, events: s.events.map(({ s: i, ...e }) => (i === undefined ? e : { ...e, levels: old.levels[i] })) });
// APL도 끝난 시리즈는 한 번 받은 것을 계속 쓴다.
for (const s of apls) { const p = old.series.find((x) => x.id === s.id); jobs.push([s.id, async () => (s.end < day && p?.events.length ? inflate(p) : apl(s))]); }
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
const done = new Set(got.map((s) => s.id));
const series = [...got, ...manual.filter((s) => !done.has(s.id))].map((s) => ({ ...s, ...place(s) })).sort((a, b) => (a.start < b.start ? -1 : a.start > b.start ? 1 : a.id < b.id ? -1 : 1)).map((s) => ({ ...s, events: s.events.map(({ levels: l, ...e }) => { if (!l?.length) return e; const k = JSON.stringify(l); if (!idx.has(k)) { idx.set(k, levels.length); levels.push(l); } return { ...e, s: idx.get(k) }; }) }));
const out = check({ v: 1, updated: now.toISOString(), series, levels });
writeFileSync(OUT, JSON.stringify(out).replace(/(\{"id":)/g, '\n$1').replace('"levels":[', '\n"levels":[') + '\n');
console.log(`catalog.json: 대회 ${series.length}개, 이벤트 ${series.reduce((n, s) => n + s.events.length, 0)}개, 블라인드 표 ${levels.length}종, ${(readFileSync(OUT).length / 1024).toFixed(0)}KB${failed ? `, 실패 ${failed}곳` : ''}`);
process.exit(failed ? 1 : 0);
