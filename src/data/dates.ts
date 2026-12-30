const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

/** Sample holiday list. Replace with the plant holiday calendar. */
export const HOLIDAYS: Record<string, string> = { '2027-01-26': 'Holiday' };

const pad = (n: number) => String(n).padStart(2, '0');
export const iso = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const parse = (s: string) => {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (s: string, n: number) => {
  const d = parse(s);
  d.setDate(d.getDate() + n);
  return iso(d.getFullYear(), d.getMonth(), d.getDate());
};
export const weekday = (s: string) => DAY[parse(s).getDay()];
export const dayOfMonth = (s: string) => parse(s).getDate();
export const isOff = (s: string) => [0, 6].includes(parse(s).getDay()) || s in HOLIDAYS;

export const shortDate = (s: string) => `${weekday(s)} ${dayOfMonth(s)} ${MONTHS[parse(s).getMonth()].slice(0, 3)}`;
export const range = (a: string, b: string) => (a === b ? shortDate(a) : `${shortDate(a)} – ${shortDate(b)}`);

export function workingDays(a: string, b: string) {
  let n = 0;
  for (let d = a; d <= b; d = addDays(d, 1)) if (!isOff(d)) n++;
  return n;
}
export const daysText = (a: string, b: string) => {
  const n = workingDays(a, b);
  return `${n} ${n === 1 ? 'day' : 'days'}`;
};
/** Monday to Friday of the week that holds this date. */
export function weekOf(s: string) {
  const monday = addDays(s, -((parse(s).getDay() + 6) % 7));
  return [0, 1, 2, 3, 4].map((n) => addDays(monday, n));
}
