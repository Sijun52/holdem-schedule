// 손으로 옮긴 대회. 주최사 페이지에서 자동으로 받을 수 없는 것만 여기 둔다.
// 각 대회의 src는 숫자를 확인한 곳, checked는 확인한 날이다. 확인하지 못한 값은 적지 않는다(빈칸이 틀린 값보다 낫다).
// 고친 뒤 `node collect.mjs`를 돌리면 catalog.json에 합쳐진다.
import { dec } from './dec2026.mjs';
import { early } from './early2027.mjs';

/** '100/200' 또는 '100/200/200' 목록 → [레벨, 분, SB, BB, 앤티]. 'B15'는 15분 휴식, 'B'는 길이가 공개되지 않은 휴식. mins(레벨) → 분 */
const table = (text, mins, from = 1) => { let lv = from; return text.trim().split(/\s+/).map((x) => { if (x[0] === 'B') return [0, +x.slice(1) || null]; const [sb, bb, ante = 0] = x.split('/').map(Number); const n = lv++; return [n, typeof mins === 'function' ? mins(n) : mins, sb, bb, ante]; }); };

/* ---------- HPT 7회: 공식 플레이어 가이드 PDF ---------- */
const HPT_1 = '100/100 100/200/200 200/300/300';
const HPT_MID = '1000/2000/2000 1500/2500/2500 1500/3000/3000 2000/4000/4000';
const HPT_HI = '10000/15000/15000 10000/20000/20000 15000/25000/25000';
const hptMain = table(`${HPT_1} B15 200/400/400 300/500/500 300/600/600 B15 400/800/800 500/1000/1000 600/1200/1200 1000/1500/1500 B30
  ${HPT_MID} B15 3000/5000/5000 3000/6000/6000 4000/8000/8000 5000/10000/10000 B15
  6000/12000/12000 ${HPT_HI} B15 20000/30000/30000 20000/40000/40000 25000/50000/50000 30000/60000/60000 B15
  40000/80000/80000 50000/100000/100000 75000/125000/125000 75000/150000/150000 B15 100000/200000/200000 125000/250000/250000 150000/300000/300000 200000/400000/400000 B15
  300000/500000/500000 300000/600000/600000 400000/800000/800000 500000/1000000/1000000`, 35);
const HPT_TAIL = `${HPT_MID} 3000/5000/5000 B15 3000/6000/6000 4000/8000/8000 5000/10000/10000 6000/12000/12000 10000/15000/15000 B15
  10000/20000/20000 15000/25000/25000 20000/30000/30000 20000/40000/40000 25000/50000/50000 B15 30000/60000/60000 40000/80000/80000 50000/100000/100000 75000/125000/125000 75000/150000/150000 B15
  100000/200000/200000 125000/250000/250000 150000/300000/300000 200000/400000/400000 300000/500000/500000 B15 300000/600000/600000 400000/800000/800000 500000/1000000/1000000`;
const HPT_5_10 = '200/400/400 300/500/500 B15 300/600/600 400/800/800 500/1000/1000 600/1200/1200 1000/1500/1500';
const hptTurbo = table(`${HPT_1} ${HPT_5_10} B15 ${HPT_TAIL}`, 20);
// 25/20분: 등록 마감(11레벨 전)이 18:55이므로 10레벨까지 25분, 그 뒤 20분이다.
const hptDeep = table(`100/200 100/200/200 200/300/300 ${HPT_5_10} B30 ${HPT_TAIL} 600000/1200000/1200000 800000/1600000/1600000 1000000/2000000/2000000`, (n) => (n <= 10 ? 25 : 20));
const hptDay = (d, a, b) => [
  { n: 1, name: `메인 이벤트 DAY 1${a}`, d, t: '10:30', reg: '17:20', rl: 11, bt: '티켓 2장', gtd: 1.7e9, stack: 30000, main: true, levels: hptMain },
  { n: 1, name: `메인 이벤트 DAY 1${b} (터보)`, d, t: '18:20', reg: '22:10', rl: 11, bt: '티켓 2장', gtd: 1.7e9, stack: 30000, main: true, levels: hptTurbo },
];

/* ---------- APS × 풀팟 챔피언십 Ⅲ: 공식 공지의 일정표 이미지. 저녁 휴식 외 휴식 길이는 공개되지 않았다 ---------- */
const APS_1 = `100/200 200/300/300 200/400/400 300/500/500 B 300/600/600 400/800/800 500/1000/1000 600/1200/1200 B
  1000/1500/1500 1000/2000/2000 1500/2500/2500 1500/3000/3000 B 2000/3000/3000 2000/4000/4000 3000/5000/5000`;
const APS_2 = `3000/6000/6000 4000/8000/8000 5000/10000/10000 6000/12000/12000 10000/15000/15000 B 10000/20000/20000 15000/25000/25000 15000/30000/30000 20000/40000/40000 25000/50000/50000 B
  30000/60000/60000 40000/80000/80000 50000/100000/100000 75000/125000/125000 75000/150000/150000 B 100000/200000/200000 150000/250000/250000 150000/300000/300000 200000/400000/400000 250000/500000/500000`;
const apsSide = table(`100/200/200 200/300/300 200/400/400 300/500/500 300/600/600 B 400/800/800 500/1000/1000 600/1200/1200 1000/1500/1500 B60
  1000/2000/2000 1000/2500/2500 1500/2500/2500 1500/3000/3000 2000/4000/4000 B 3000/5000/5000 3000/6000/6000 4000/8000/8000 5000/10000/10000 10000/15000/15000 10000/20000/20000 B
  15000/30000/30000 20000/40000/40000 25000/50000/50000 30000/60000/60000 50000/75000/75000 75000/150000/150000 B 100000/200000/200000 125000/250000/250000 150000/300000/300000 200000/400000/400000 250000/500000/500000 300000/600000/600000`, (n) => (n < 15 ? 30 : 20));
const apsMain = (name, d, t, min) => ({ n: 1, name, d, t, rl: 13, bt: '30 INDEX', gtd: 4e8, stack: 30000, main: true, levels: table(APS_1, min) });

/* ---------- 러너원 시즌2: 공식 안내 글(2026-12-16) ---------- */
const r1 = [['02-25', '17:00 오프너'], ['02-26', '12:00 8맥스 프리즈아웃', '16:00 슈퍼 하이롤러 DAY 1', '19:30 레이트 나이트 터보'], ['02-27', '12:00 메인 이벤트 DAY 1A', '14:00 슈퍼 하이롤러 파이널 데이', '15:00 레이디스 챔피언십', '19:30 새터데이 나이트 스페셜'],
  ['02-28', '12:00 메인 이벤트 DAY 1B', '15:00 싱글데이 하이롤러 I', '19:30 레이트 나이트 터보'], ['03-01', '12:00 메인 이벤트 DAY 1C', '15:00 7맥스 챔피언십'], ['03-05', '12:00 메인 이벤트 DAY 1D', '15:00 NLH 클래식', '19:30 레이트 나이트 터보'],
  ['03-06', '12:00 메인 이벤트 DAY 1E', '15:00 싱글데이 하이롤러 II', '19:30 레이트 나이트 터보'], ['03-07', '12:00 메인 이벤트 파이널 데이', '13:00 딥스택 클로저']]
  .flatMap(([d, ...a]) => a.map((x) => ({ name: x.slice(6), d: `2027-${d}`, t: x.slice(0, 5), main: x.includes('메인') })));

/* ---------- 러너원 시즌1: 공식 일정표 이미지 ---------- */
const r1one = [['05', '11:00', 'A'], ['06', '11:00', 'B'], ['11', '11:00', 'C'], ['11', '18:00', 'D'], ['12', '11:00', 'E'], ['12', '18:00', 'F']].map(([d, t, x]) => { const turbo = t === '18:00'; return { n: 1, name: `메인 이벤트 DAY 1${x}${turbo ? ' (터보)' : ''}`, d: `2026-12-${d}`, t, reg: turbo ? '21:50' : '17:00', bt: '티켓 10장', gtd: 1e9, stack: 35000, main: true, note: `레벨 ${turbo ? 20 : 30}분` }; })
  .concat([{ n: 1, name: '메인 이벤트 DAY 2 · 파이널', d: '2026-12-13', t: '11:00', gtd: 1e9, main: true, note: '레벨 40분, 파이널 테이블 50분' }, { name: '딥스택 클로저', d: '2026-12-13', t: '13:00', reg: '18:00', bt: '티켓 5장', gtd: 1e8, stack: 40000, note: '레벨 25분' }]);

const FOREIGN = true; // 외국인 전용 카지노: 국내에 사는 한국인은 들어갈 수 없다
const at = '2026-12-30';
const S = (id, tour, name, city, venue, region, cur, start, end, src, x = {}) => ({ id, tour, name, city, venue, region, cur, start, end, src, checked: at, events: [], ...x });
const ept = (id, city, name, venue, cur, a, b, x) => S(id, 'EPT', name, city, venue, 'world', cur, a, b, 'pokerstarslive.com', x);
// 이벤트가 발표되면 collect.mjs가 quadspoker.vn에서 채운다. 그 전에는 지난 시즌 일정을 참고로 연결한다(ref).
const qpc = (id, name, a, b, x = { ref: 'qpc-winter-2026' }) => S(id, 'QPC', name, '하노이', 'Quads Hanoi Poker Club', 'world', 'VND', a, b, 'quadspoker.vn', x);

/* ---------- APL 밀리언 시드니: 공개 일정의 주요 이벤트 ---------- */
const syd = (name, a, z, b, x) => ({ name, d: `2027-${a}`, ...(z ? { to: `2027-${z}` } : {}), b, ...x }); const sydMain = (k, d, t, x) => ({ name: `APL Million Main Event ${k}`, d: `2027-${d}`, t, main: true, ...x });
const apl27 = [
  syd('Opening Event', '02-24', '02-28', 1150), syd('Genesis', '02-24', '02-27', 360), syd('Deep Freeze', '02-27', '02-28', 600), syd('Mystery Bounty', '02-28', '03-01', 1350),
  ...[['02-28', '12:15'], ['03-07', '18:15'], ['03-10', '16:15'], ['03-11', '16:30'], ['03-12', '12:15'], ['03-12', '20:15']].map(([d, t], i) => sydMain(`Flight ${i + 1}${i === 5 ? ' Turbo' : ''}`, d, t, { rl: 10, b: 1500, stack: 30000, note: `레벨 ${i === 5 ? 20 : 40}분` })),
  syd('Centurion', '03-01', '03-03', 2500, { stack: 100000 }), syd('Teams Event', '03-02', '', 600), syd('Mini-Main Event', '03-03', '03-07', 600), syd('PLO High Roller', '03-06', '03-07', 2500, { stack: 50000 }), syd('Monster Freeze', '03-07', '03-08', 1200),
  syd('Jackstar Super High Roller', '03-08', '03-11', 1500, { stack: 80000 }), syd('Big Bounty', '03-09', '03-10', 600), syd('Ladies Event', '03-11', '', 460), sydMain('Day 2', '03-13', '12:15'), sydMain('Day 3', '03-14', '12:15'),
  syd('$5K Shot Clock Challenge', '03-14', '03-15', 5000, { stack: 80000 }), sydMain('Final Table', '03-15', '11:30'), syd('Monster Stack', '03-15', '', 460)];

export const manual = [
  /* 2026년 12월에 열린 대회 */
  S('runner-one-1', '러너원', '러너원 포커 시리즈 R1', '서울', '구로 G스타디움', 'kr', 'KRW', '2026-12-05', '2026-12-13', 'runnerpoker.com', { events: r1one }),
  S('holdem-masters-9', 'WPL', '홀덤 마스터스 9회', '서울', '야자수 서울센터', 'kr', 'KRW', '2026-10-02', '2026-12-13', 'holdemgo.com', { part: true, events: [
    { name: 'WPL 메인 DAY 2-A', d: '2026-11-15', bt: '초대권', gtd: 2e9, main: true }, { name: '미니 메인 DAY 2 · 파이널', d: '2026-12-11', bt: '초대권', gtd: 4e8 }, { name: 'WPL 메인 DAY 2-B', d: '2026-12-12', bt: '초대권', gtd: 2e9, main: true }, { name: 'WPL 메인 DAY 3 · 파이널', d: '2026-12-13', bt: '초대권', gtd: 2e9, main: true }] }),
  S('pfgt-cl-2026', 'PFGT', 'PFGT 피망 챔피언스 리그', '시흥', 'KIMS 거북섬', 'kr', 'KRW', '2026-09-20', '2026-12-28', 'holdemguidebook.com', { part: true, events: [
    ...['13', '23', '24', '25'].map((d) => ({ name: '메인 이벤트 DAY 1', d: `2026-12-${d}`, bt: '참가권', gtd: 1.1e9, main: true })), { name: '메인 이벤트 DAY 2 · 파이널', d: '2026-12-26', to: '2026-12-28', gtd: 1.1e9, main: true }] }),
  S('holdem-masters-10', 'WPL', '홀덤 마스터스 10회', '서울', '야자수 서울센터', 'kr', 'KRW', '2026-12-07', '2027-01-03', 'holdemgo.com', { part: true, events: [
    { name: 'WPL 메인 이벤트 DAY 1', d: '2026-12-20', to: '2027-01-02', bt: '초대권', main: true }, { name: 'WPL 메인 이벤트 DAY 2 · 파이널', d: '2027-01-03', t: '11:00', bt: '초대권', main: true }] }),
  S('lapt-2026-12', 'LAPT', 'LES A 포커 투어', '제주', 'LES A 카지노', 'kr', 'KRW', '2026-12-06', '2026-12-12', 'somuchpoker.com', { foreign: FOREIGN, events: dec.lapt }),
  S('ajpc-incheon-2026-12', 'AJPC', 'AJPC 사무라이 서킷 인천', '인천', '파라다이스시티', 'kr', 'KRW', '2026-12-04', '2026-12-13', 'somuchpoker.com', { part: true, foreign: FOREIGN, events: dec.ajpc }),
  S('kpc-2026-12', 'KPC', 'KPC 포커 시리즈 12월', '제주', 'LES A 카지노', 'kr', 'KRW', '2026-12-01', '2026-12-10', 'holdemgo.com', { foreign: FOREIGN }),
  S('rpt-grand-final-2026', 'RPT', 'RPT 그랜드 파이널', '하노이', 'Royal Poker Club', 'world', 'VND', '2026-11-30', '2026-12-11', 'somuchpoker.com', { part: true, events: dec.rpt }),
  S('grand-hanoi-2026', 'GP', '그랜드 하노이 포커컵', '하노이', 'Grand Poker', 'world', 'VND', '2026-12-24', '2026-12-30', 'holdemgo.com'),
  S('manila-megastack-25', 'PokerStars', '마닐라 메가스택 25', '마닐라', 'Okada Manila', 'world', 'PHP', '2026-11-26', '2026-12-07', 'somuchpoker.com', { part: true, events: dec.mm25 }),
  S('manila-december-2026', 'PokerStars', '마닐라 12월 스페셜', '마닐라', 'Okada Manila', 'world', 'PHP', '2026-12-08', '2026-12-21', 'holdemgo.com', { part: true, events: [
    { name: '메인 이벤트 (1주차)', d: '2026-12-11', to: '2026-12-13', b: 2000, gtd: 5e5, main: true }, { name: '메인 이벤트 (2주차)', d: '2026-12-18', to: '2026-12-20', b: 2000, gtd: 5e5, main: true }] }),
  S('wwp-6', 'WWP', 'WWP 시리즈 6', '타이베이', 'Win Win Poker', 'world', 'TWD', '2026-12-03', '2026-12-13', 'holdemgo.com', { part: true, events: [{ name: '메인 이벤트', d: '2026-12-06', to: '2026-12-13', b: 6000, gtd: 1e7, main: true }] }),
  S('ola-taipei-2026', 'OLA', 'OLA 포커 투어 타이베이', '타이베이', 'CTP Asia Poker Arena', 'world', 'TWD', '2026-12-16', '2026-12-21', 'somuchpoker.com', { part: true, events: dec.ola }),
  S('jopt-tokyo-2027-01', 'JOPT', 'JOPT 도쿄 #01', '도쿄', 'Belle Salle Takadanobaba', 'world', 'JPY', '2026-12-24', '2027-01-03', 'pubfelt.com', { part: true, events: [
    { name: '메인 이벤트 한국 DAY 1 (구로 G스타디움)', d: '2026-12-20', main: true }, { name: '메인 이벤트 DAY 2', d: '2027-01-02', main: true }, { name: '메인 이벤트 파이널', d: '2027-01-03', main: true }] }),
  S('cpg-masters-2026', 'CPG', 'CPG 마스터스', '싼야', 'JW Marriott Sanya Dadonghai Bay', 'world', 'CNY', '2026-12-18', '2026-12-24', 'somuchpoker.com', { part: true, events: [{ name: '메인 이벤트 DAY 1', d: '2026-12-19', to: '2026-12-20', main: true }] }),
  ept('ept-prague-2026', '프라하', 'EPT 프라하 2026', 'Hilton Prague', 'EUR', '2026-12-02', '2026-12-13', { part: true, events: dec.ept, src: 'somuchpoker.com' }),
  S('wsop-paradise-2026', 'WSOP', 'WSOP 파라다이스', '나소', 'Baha Mar', 'world', 'USD', '2026-12-02', '2026-12-17', 'somuchpoker.com', { part: true, events: dec.wsop }),
  S('wpt-world-2026', 'WPT', 'WPT 월드 챔피언십', '라스베이거스', 'Wynn Las Vegas', 'world', 'USD', '2026-11-27', '2026-12-21', 'somuchpoker.com', { part: true, events: dec.wpt }),
  /* 2027년 */
  S('hpt-7', 'HPT', 'HPT 7회', '서울', 'HW컨벤션센터', 'kr', 'KRW', '2027-01-28', '2027-01-31', 'hangamepokertour.com', { events: [
    ...hptDay('2027-01-28', 'A', 'B'), ...hptDay('2027-01-29', 'C', 'D'), ...hptDay('2027-01-30', 'E', 'F'),
    { n: 1, name: '메인 이벤트 DAY 2 · 파이널', d: '2027-01-31', t: '10:30', gtd: 1.7e9, main: true, note: 'DAY 1이 끝난 레벨부터 이어서 진행합니다. 레벨 40분, 파이널 테이블 50분, 헤즈업 25분.' },
    { n: 2, name: '딥스택 터보', d: '2027-01-31', t: '14:00', reg: '18:55', rl: 11, bt: '티켓 1장', gtd: 1e8, stack: 40000, levels: hptDeep },
  ] }),
  S('aps-fulpot-3', 'APS', 'APS × 풀팟 챔피언십 Ⅲ', '서울', '뉴스톤아레나 강남', 'kr', 'KRW', '2027-01-15', '2027-01-17', 'apokerseries.com', { events: [
    { name: '새틀라이트 8 to 1', d: '2027-01-15', t: '17:00' },
    apsMain('메인 이벤트 DAY 1A', '2027-01-15', '18:00', 25),
    { n: 2, name: '팀 매치', d: '2027-01-16', t: '12:00', bt: '100 INDEX', gtd: 2e7, stack: 20000, note: '레벨 8분' },
    apsMain('메인 이벤트 DAY 1B', '2027-01-16', '13:00', 25),
    { n: 3, name: '오프닝', d: '2027-01-16', t: '13:00', rl: 15, bt: '30 INDEX', gtd: 4e7, stack: 50000, levels: apsSide },
    apsMain('메인 이벤트 DAY 1C (터보)', '2027-01-16', '19:00', 20),
    { n: 1, name: '메인 이벤트 DAY 2 · 파이널', d: '2027-01-17', t: '12:00', gtd: 4e8, main: true, levels: table(APS_2, 30, 16), note: '파이널 테이블은 레벨 40분입니다.' },
    { n: 4, name: '클라이맥스', d: '2027-01-17', t: '14:00', rl: 15, bt: '40 INDEX', gtd: 7e7, stack: 50000, levels: apsSide },
  ] }),
  S('aps-1b-2027', 'APS', 'APS × 풀팟 1빌리언 챔피언십', '서울', '뉴스톤아레나 강남', 'kr', 'KRW', '2027-03-27', '2027-03-28', 'apokerseries.com'),
  S('aps-vietnam-2', 'APS', 'APS 베트남 시즌2 (CPM 시즌5)', '하노이', 'Center Point Poker Club', 'world', 'VND', '2027-01-03', '2027-01-14', 'apokerseries.com'),
  S('runner-one-2', '러너원', '러너원 포커 시리즈 시즌2', '서울', '구로 G스타디움', 'kr', 'KRW', '2027-02-25', '2027-03-07', 'runnerpoker.com', { events: r1 }),
  S('supercup-jeju-8', '슈퍼컵', '슈퍼컵 제주 8회', '제주', '메종 글래드 제주', 'kr', 'KRW', '2027-01-10', '2027-01-17', 'pokerwv.com'),
  S('kpc-2027-01', 'KPC', 'KPC 포커 시리즈 제주', '제주', 'LES A 카지노', 'kr', 'KRW', '2027-01-02', '2027-01-13', 'somuchpoker.com', { foreign: FOREIGN, events: early.kpc }),
  S('wpt-prime-taiwan-2027', 'WPT', 'WPT 프라임 타이완', '타이베이', 'CTP Asia Poker Arena', 'world', 'TWD', '2027-01-02', '2027-01-11', 'somuchpoker.com', { events: early.wptw }),
  S('poker-dream-27', 'Poker Dream', '포커드림 27 콜롬보', '콜롬보', 'City of Dreams Sri Lanka', 'world', 'USD', '2027-01-11', '2027-01-17', 'somuchpoker.com', { part: true, events: [{ name: 'Main Event', d: '2027-01-14', to: '2027-01-17', b: 800, gtd: 500000, main: true }] }),
  S('wpt-cambodia-2027', 'WPT', 'WPT 캄보디아', '프놈펜', 'NagaWorld', 'world', 'USD', '2027-01-12', '2027-02-02', 'somuchpoker.com', { part: true, events: [
    { name: 'WPT Prime Cambodia Championship', d: '2027-01-22', to: '2027-01-26', b: 1100, gtd: 5e5, main: true }, { name: 'WPT Cambodia Championship', d: '2027-01-27', to: '2027-02-01', b: 3500, gtd: 1e6, main: true }] }),
  S('poker-dream-28', 'Poker Dream', '포커드림 28 겐팅', '겐팅', 'Genting Highlands', 'world', 'MYR', '2027-01-21', '2027-02-01', 'somuchpoker.com'),
  S('manila-super-series-25', 'MSS', '마닐라 슈퍼 시리즈 25', '마닐라', 'Okada Manila', 'world', 'PHP', '2027-01-22', '2027-01-31', 'pokerstarslivemanila.com', { events: early.mss }),
  /* 블러프앤캐치(bluffcatch.com) 일정에서 찾은 대회. 이벤트는 주최사나 매체 일정표에서 확인한 것만 적었다. */
  S('trident-alpha-1', 'Trident', '트라이던트 포커 시리즈 α', '싱가포르', 'World Legacy 크루즈', 'world', 'SGD', '2026-12-04', '2026-12-06', 'bluffcatch.com'),
  S('wwp-1st-2027', 'WWP', 'WWP 1주년 스페셜', '타이베이', 'Win Win Poker', 'world', 'TWD', '2027-01-06', '2027-01-10', 'somuchpoker.com', { events: early.wwp }),
  S('tmt-21', 'TMT', '타이완 밀리언스 21회', '타이베이', 'Red Space', 'world', 'TWD', '2027-01-13', '2027-02-01', 'somuchpoker.com', { events: early.tmt }),
  S('poker-dream-29', 'Poker Dream', '포커드림 29 타이완', '타이베이', 'Win Win Poker', 'world', 'TWD', '2027-02-19', '2027-03-01', 'bluffcatch.com'),
  S('manila-megastack-26', 'PokerStars', '마닐라 메가스택 26', '마닐라', 'Okada Manila', 'world', 'PHP', '2027-02-22', '2027-03-07', 'pokerstarslivemanila.com', { events: early.mm26 }),
  S('apl-million-sydney-2027', 'APL 호주', 'APL 밀리언 시드니', '시드니', 'The Star Sydney', 'world', 'AUD', '2027-02-24', '2027-03-15', 'australianpokerschedule.com.au', { part: true, events: apl27 }),
  S('wpt-lapc-2027', 'WPT', 'WPT LAPC 챔피언십', '로스앤젤레스', 'Commerce Casino', 'world', 'USD', '2027-02-26', '2027-03-03', 'worldpokertour.com', { part: true, events: [{ name: 'WPT LAPC Championship', d: '2027-02-26', to: '2027-03-03', b: 10000, main: true }] }),
  S('rdpt-taiwan-2027', 'RDPT', 'RDPT 타이완', '타이베이', 'CTP Asia Poker Arena', 'world', 'TWD', '2027-02-27', '2027-03-07', 'somuchpoker.com', { events: early.rdpt }),
  S('rpt-paladin-2027', 'RPT', 'RPT 팔라딘', '하노이', 'Royal Poker Club', 'world', 'VND', '2027-03-17', '2027-03-28', 'bluffcatch.com'),
  S('jopt-osaka-2027-01', 'JOPT', 'JOPT 오사카 #01', '오사카', 'Dojima River Forum', 'world', 'JPY', '2027-03-18', '2027-03-22', 'bluffcatch.com'),
  S('ps-manila-special-2027', 'PokerStars', '마닐라 스페셜', '마닐라', 'Okada Manila', 'world', 'PHP', '2027-03-29', '2027-04-04', 'bluffcatch.com'),
  S('hsop-grinder-2027', 'HSOP', 'HSOP 그라인더 시리즈', '하노이', 'Grand Plaza Hanoi', 'world', 'VND', '2027-03-31', '2027-04-11', 'bluffcatch.com'),
  S('appt-korea-2027', 'APPT', 'APPT 코리아', '장소 미정', '', 'kr', 'KRW', '2027-04-01', '2027-04-12', 'bluffcatch.com'),
  S('aussie-millions-2027', 'Aussie Millions', '오지 밀리언스', '멜버른', 'Crown Melbourne', 'world', 'AUD', '2027-04-08', '2027-04-24', 'crownmelbourne.com.au', { part: true, events: [{ name: 'Main Event', d: '2027-04-18', to: '2027-04-24', b: 10600, main: true }] }),
  S('okada-millions-2027', 'PokerStars', '오카다 마닐라 밀리언스', '마닐라', 'Okada Manila', 'world', 'PHP', '2027-04-26', '2027-05-09', 'pokerstarslivemanila.com'),
  S('sydney-champs-2027', 'Star Poker', '시드니 챔프스', '시드니', 'The Star Sydney', 'world', 'AUD', '2027-05-05', '2027-05-18', 'bluffcatch.com'),
  S('rpt-marshal-2027', 'RPT', 'RPT 마셜', '하노이', 'Royal Poker Club', 'world', 'VND', '2027-06-02', '2027-06-13', 'bluffcatch.com'),
  S('appt-manila-2027', 'APPT', 'APPT 마닐라', '마닐라', 'Okada Manila', 'world', 'PHP', '2027-07-26', '2027-08-09', 'bluffcatch.com'),
  S('rpt-regent-2027', 'RPT', 'RPT 리젠트', '하노이', 'Royal Poker Club', 'world', 'VND', '2027-09-04', '2027-09-15', 'bluffcatch.com'),
  S('rpt-emperor-2027', 'RPT', 'RPT 엠퍼러', '하노이', 'Royal Poker Club', 'world', 'VND', '2027-11-30', '2027-12-11', 'bluffcatch.com'),
  qpc('qpc-winter-2026', 'QPC 윈터 2026', '2026-12-12', '2026-12-23', {}),
  qpc('qpc-spring-2027', 'QPC 스프링', '2027-03-05', '2027-03-17'), qpc('qpc-summer-2027', 'QPC 서머', '2027-05-07', '2027-05-18'),
  qpc('qpc-autumn-2027', 'QPC 오텀', '2027-09-18', '2027-09-29'), qpc('qpc-winter-2027', 'QPC 윈터', '2027-12-12', '2027-12-23'),
  S('triton-one-jeju-2027', 'Triton', '트라이튼 원 제주', '제주', 'LES A 카지노', 'kr', 'USD', '2027-02-25', '2027-03-07', 'tritonpokerseries.com', { foreign: FOREIGN }),
  S('triton-jeju-2027', 'Triton', '트라이튼 슈퍼 하이롤러 제주', '제주', 'LES A 카지노', 'kr', 'USD', '2027-03-07', '2027-03-20', 'tritonpokerseries.com', { foreign: FOREIGN }),
  S('triton-montenegro-2027', 'Triton', '트라이튼 몬테네그로', '부드바', 'Maestral Resort', 'world', 'USD', '2027-05-09', '2027-05-24', 'tritonpokerseries.com'),
  ept('ept-paris-2027', '파리', 'EPT 파리', 'Le Palais des Congrès', 'EUR', '2027-02-09', '2027-02-20'),
  ept('ept-monte-carlo-2027', '몬테카를로', 'EPT 몬테카를로', 'Sporting Monte-Carlo', 'EUR', '2027-04-21', '2027-05-01'),
  ept('ept-barcelona-2027', '바르셀로나', 'EPT 바르셀로나', 'Casino Barcelona', 'EUR', '2027-08-15', '2027-08-28'),
  ept('ept-malta-2027', '몰타', 'EPT 몰타', 'Portomaso Casino', 'EUR', '2027-09-28', '2027-10-09'),
  ept('ept-prague-2027', '프라하', 'EPT 프라하', 'Hilton Prague', 'EUR', '2027-11-28', '2027-12-09'),
  S('wsop-europe-2027', 'WSOP', 'WSOP 유럽', '프라하', 'Hilton Prague', 'world', 'EUR', '2027-03-22', '2027-04-05', 'pokertube.com', { part: true, events: [{ name: 'Main Event', d: '2027-03-26', to: '2027-04-01', b: 5000, main: true }] }),
];

// 자동으로 받는 대회: 이름·도시만 우리말로 정해 둔다.
export const aptNames = {
  'apt-jeju-classic-south-korea-2027': { name: 'APT 제주 클래식', city: '제주', venue: 'LES A 카지노', region: 'kr', foreign: FOREIGN },
  'apt-taipei-taiwan-2027': { name: 'APT 타이베이', city: '타이베이', venue: 'Red Space' },
  'apt-incheon-south-korea-2027': { name: 'APT 인천', city: '인천', venue: '파라다이스시티', region: 'kr', foreign: FOREIGN },
  'apt-jeju-south-korea-2027': { name: 'APT 제주', city: '제주', venue: 'LES A 카지노', region: 'kr', foreign: FOREIGN },
  'apt-championship-taiwan-2027': { name: 'APT 챔피언십 타이베이', city: '타이베이', venue: 'Red Space' },
};
// APL: no는 acepokerleague.com의 시리즈 번호. 이벤트가 발표되면 수집기가 채운다.
const apl = (id, no, name, city, region, cur, a, b, venue = '') => ({ no, ...S(id, 'APL', name, city, venue, region, cur, a, b, 'acepokerleague.com') });
export const apls = [
  apl('apl-winter-2026', 32, 'APL 윈터 게임즈', '서울', 'kr', 'KRW', '2026-12-23', '2026-12-27', '세종대학교 광개토관'),
  apl('apl-seoul-2027-1', 33, 'APL 서울 서킷 Ⅰ', '서울', 'kr', 'KRW', '2027-01-22', '2027-01-24'), apl('apl-osaka-2027', 34, 'APL 오사카', '오사카', 'world', 'JPY', '2027-02-19', '2027-02-23'),
];
export const aspt = [{ id: 'aspt-korea-2027', url: 'https://aspt.world/en/events/aspt-korea-2027/', tour: 'ASPT', name: 'ASPT 코리아', city: '인천', venue: '파라다이스시티', region: 'kr', cur: 'KRW', start: '2027-01-22', end: '2027-01-31', src: 'aspt.world', foreign: FOREIGN }];
