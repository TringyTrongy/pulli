// Tamil solar date for a civil day in India, from the sun's sidereal longitude.
// Rule used in Tamil Nadu: the month begins on the day the sun enters the sign,
// if that happens before sunset, otherwise on the next day.

export const MONTHS = [
  ['சித்திரை', 'Chithirai'], ['வைகாசி', 'Vaikasi'], ['ஆனி', 'Aani'], ['ஆடி', 'Aadi'],
  ['ஆவணி', 'Avani'], ['புரட்டாசி', 'Purattasi'], ['ஐப்பசி', 'Aippasi'], ['கார்த்திகை', 'Karthigai'],
  ['மார்கழி', 'Margazhi'], ['தை', 'Thai'], ['மாசி', 'Maasi'], ['பங்குனி', 'Panguni'],
];
export const WEEKDAYS = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'];

const RAD = Math.PI / 180;
const mod = (a, n) => ((a % n) + n) % n;

/** Sun's apparent longitude minus the Lahiri ayanamsa, in degrees. `t` in ms UTC. */
export function siderealSun(t) {
  const d = t / 86400000 + 2440587.5 - 2451545;
  const T = d / 36525;
  const L = 280.46646 + 36000.76983 * T;
  const M = (357.52911 + 35999.05029 * T) * RAD;
  const C = (1.914602 - 0.004817 * T) * Math.sin(M) + 0.019993 * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  const apparent = L + C - 0.00569;
  const ayanamsa = 23.853 + 1.39697 * T; // Lahiri: 23.853 deg at J2000, plus precession
  return mod(apparent - ayanamsa, 360);
}
const sunset = (y, m, d) => Date.UTC(y, m - 1, d, 12, 45); // 18:15 IST

/** Civil date in India -> { month: 0..11, day, ta, en } */
export function tamilDate(y, m, d) {
  const signAt = (off) => Math.floor(siderealSun(sunset(y, m, d - off)) / 30);
  const month = signAt(0);
  let day = 1;
  while (day < 33 && signAt(day) === month) day++;
  return { month, day, ta: MONTHS[month][0], en: MONTHS[month][1] };
}
export function todayInIndia(now = Date.now()) {
  const t = new Date(now + 5.5 * 3600000);
  return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), w: t.getUTCDay() };
}
