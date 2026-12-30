// 대회 도시와 대회장 위치. 앱의 항공·숙소 조회 주소를 만들 때 쓴다.
// 좌표는 OpenStreetMap, trip은 트립닷컴 도시 번호(주소에 보이는 값), air는 가장 가까운 공항, fly는 트립닷컴 항공 도시 코드.
export const cities = {
  서울: { en: 'Seoul', trip: 274 }, 인천: { en: 'Incheon', trip: 410 }, 제주: { en: 'Jeju', trip: 737, air: 'CJU', fly: 'cju' },
  하노이: { en: 'Hanoi', trip: 286, air: 'HAN', fly: 'han' }, 타이베이: { en: 'Taipei', trip: 617, air: 'TPE', fly: 'tpe' }, 마닐라: { en: 'Manila', trip: 364, air: 'MNL', fly: 'mnl' },
  프놈펜: { en: 'Phnom Penh', trip: 303, air: 'KTI', fly: 'pnh' }, 겐팅: { en: 'Genting Highlands', trip: 64, air: 'KUL', fly: 'kul' }, 콜롬보: { en: 'Colombo', trip: 810, air: 'CMB', fly: 'cmb' },
  파리: { en: 'Paris', trip: 192, air: 'CDG', fly: 'par' }, 몬테카를로: { en: 'Monte Carlo', trip: 61481, air: 'NCE', fly: 'nce' }, 바르셀로나: { en: 'Barcelona', trip: 40795, air: 'BCN', fly: 'bcn' },
  몰타: { en: "St. Julian's", trip: 39120, air: 'MLA', fly: 'mla' }, 프라하: { en: 'Prague', trip: 1288, air: 'PRG', fly: 'prg' }, 부드바: { en: 'Budva', trip: 9411, air: 'TIV', fly: 'tiv' },
  도쿄: { en: 'Tokyo', trip: 228, air: 'HND', fly: 'tyo' }, 오사카: { en: 'Osaka', trip: 219, air: 'KIX', fly: 'osa' }, 라스베이거스: { en: 'Las Vegas', trip: 26282, air: 'LAS', fly: 'las' }, 싼야: { en: 'Sanya', trip: 43, air: 'SYX', fly: 'syx' },
  시드니: { en: 'Sydney', trip: 501, air: 'SYD', fly: 'syd' }, 멜버른: { en: 'Melbourne', trip: 358, air: 'MEL', fly: 'mel' }, 로스앤젤레스: { en: 'Los Angeles', trip: 347, air: 'LAX', fly: 'lax' }, 싱가포르: { en: 'Singapore', trip: 73, air: 'SIN', fly: 'sin' },
};
/** 대회장 이름 → [위도, 경도] */
export const venues = {
  'Royal Poker Club': [21.0186, 105.8346], 'Win Win Poker': [25.0607, 121.5228], 'The Star Sydney': [-33.8683, 151.1950], 'Crown Melbourne': [-37.8242, 144.9575], 'Commerce Casino': [33.9991, -118.1450], 'Dojima River Forum': [34.6939, 135.4893], 'Grand Plaza Hanoi': [21.0074, 105.7968],
  '세종대학교 광개토관': [37.5508, 127.0746], '야자수 서울센터': [37.5343, 127.0765], 'KIMS 거북섬': [37.3214, 126.6791], 'JW Marriott Sanya Dadonghai Bay': [18.2177, 109.5092],
  'Wynn Las Vegas': [36.1266, -115.1655], 'Baha Mar': [25.0717, -77.3985], 'Grand Poker': [21.0074, 105.7969], 'Belle Salle Takadanobaba': [35.7085, 139.7030],
  'HW컨벤션센터': [37.5973, 126.9630], '뉴스톤아레나 강남': [37.4910, 127.0323], '구로 G스타디움': [37.4998, 126.8840], '메종 글래드 제주': [33.4861, 126.4869], 'LES A 카지노': [33.3064, 126.3157], '파라다이스시티': [37.4371, 126.4599],
  'Quads Hanoi Poker Club': [21.0021, 105.8152], 'Center Point Poker Club': [21.0045, 105.8048], 'CTP Asia Poker Arena': [25.0517, 121.5370], 'Red Space': [25.0486, 121.5443], 'City of Dreams Sri Lanka': [6.9252, 79.8491], NagaWorld: [11.5558, 104.9369],
  'Genting Highlands': [3.4248, 101.7945], 'Okada Manila': [14.5143, 120.9797], 'Maestral Resort': [42.2680, 18.8934], 'Le Palais des Congrès': [48.8792, 2.2833], 'Sporting Monte-Carlo': [43.7470, 7.4382], 'Casino Barcelona': [41.3871, 2.1966], 'Portomaso Casino': [35.9207, 14.4936], 'Hilton Prague': [50.0927, 14.4392],
};
export const place = (s) => ({ ...(cities[s.city] ? { dest: cities[s.city] } : {}), ...(venues[s.venue] ? { geo: venues[s.venue] } : {}) });
