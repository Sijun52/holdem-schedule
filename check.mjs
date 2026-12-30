// 일정 자료 검사. 수집기와 앱이 같은 것을 쓴다.
const isDate = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const isTime = (t) => typeof t === 'string' && /^\d{2}:\d{2}$/.test(t);
const okNum = (v) => v === undefined || (Number.isFinite(v) && v >= 0);
const okStr = (v) => v === undefined || (typeof v === 'string' && v.length <= 300);

/** 모양이 맞지 않으면 예외. 틀린 자료로 멀쩡한 자료를 덮지 않기 위해서다. */
export function check(c) {
  const must = (ok, what) => { if (!ok) throw new Error(`대회 자료 오류: ${what}`); };
  must(c && c.v === 1 && Array.isArray(c.series) && Array.isArray(c.levels) && !Number.isNaN(Date.parse(c.updated)), '형식');
  c.levels.forEach((t, i) => must(Array.isArray(t) && t.length && t.every((r) => Array.isArray(r) && (r[1] === null || r[1] > 0) && (r[0] === 0 || (r.length >= 5 && r.every((x, k) => k === 1 || (Number.isFinite(x) && x >= 0))))), `블라인드 표 ${i}`));
  const ids = new Set();
  for (const s of c.series) {
    must(s && typeof s.id === 'string' && s.id && !ids.has(s.id) && typeof s.name === 'string' && s.name, `대회 ${s?.id}`); ids.add(s.id);
    must(isDate(s.start) && isDate(s.end) && s.start <= s.end && ['kr', 'world'].includes(s.region) && /^[A-Z]{3}$/.test(s.cur) && [s.tour, s.city, s.venue, s.src].every(okStr) && isDate(s.checked) && Array.isArray(s.events), `대회 ${s.id}`);
    must(s.geo === undefined || (Array.isArray(s.geo) && s.geo.length === 2 && Math.abs(s.geo[0]) <= 90 && Math.abs(s.geo[1]) <= 180), `대회장 위치 ${s.id}`);
    must(s.dest === undefined || (typeof s.dest.en === 'string' && s.dest.trip > 0 && (s.dest.air === undefined || (/^[A-Z]{3}$/.test(s.dest.air) && /^[a-z]{3}$/.test(s.dest.fly)))), `대회 도시 ${s.id}`);
    for (const e of s.events) must(e && typeof e.name === 'string' && e.name && isDate(e.d) && (e.to === undefined || (isDate(e.to) && e.to >= e.d)) && (e.t === undefined || isTime(e.t)) && (e.reg === undefined || isTime(e.reg)) && [e.b, e.gtd, e.stack, e.n, e.rl].every(okNum) && [e.bt, e.note, e.game, e.cur].every(okStr) && (e.s === undefined || !!c.levels[e.s]), `${s.id} ${e?.name}`);
  }
  return c;
}
