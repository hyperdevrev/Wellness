import type { Appt, Doctor, Report } from '@/api/types';

/** MSIL medical centre doctors. Sample list: roles only, until the medical centre roster is connected. */
export const DOCTORS: Doctor[] = [
  { id: 'cmo', title: 'Chief Medical Officer', place: 'Medical centre, Gurugram', modes: ['In person', 'Video call'] },
  { id: 'mo-manesar', title: 'Medical Officer', place: 'Medical centre, Manesar', modes: ['In person', 'Video call'] },
  { id: 'physician', title: 'Visiting Physician', place: 'Medical centre, Gurugram', modes: ['In person'] },
];
export const doctor = (id: string) => DOCTORS.find((d) => d.id === id) ?? DOCTORS[0];

const TIMES = ['09:30', '10:00', '10:30', '11:30', '14:30', '15:00', '16:00'];
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const fromIso = (s: string) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
export const dayLabel = (s: string) => { const d = fromIso(s); return { dow: DAY[d.getDay()], day: d.getDate(), mon: MON[d.getMonth()] }; };
export const apptWhen = (a: Pick<Appt, 'date' | 'time'>) => { const l = dayLabel(a.date); const [h, m] = a.time.split(':').map(Number); return `${l.dow} ${l.day} ${l.mon}, ${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`; };

/** Next working days (Monday to Saturday), starting tomorrow. */
export function nextDays(n = 6, from = new Date()): string[] {
  const out: string[] = [];
  const d = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  while (out.length < n) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0) out.push(iso(d)); }
  return out;
}
/** Sample free slots. Some are shown as taken so the screen looks like a real calendar. */
export function slots(doctorId: string, date: string, booked: Appt[]): { time: string; free: boolean }[] {
  const seed = [...(doctorId + date)].reduce((a, c) => a + c.charCodeAt(0), 0);
  return TIMES.map((t, i) => ({ time: t, free: (seed + i * 3) % 4 !== 0 && !booked.some((b) => b.status === 'booked' && b.doctorId === doctorId && b.date === date && b.time === t) }));
}

/** Reports grouped by checkup year, newest first. */
export function checkups(reports: Report[]) {
  const ready = reports.filter((r) => r.status === 'ready').sort((a, b) => (b.orderedAt?.getTime() ?? 0) - (a.orderedAt?.getTime() ?? 0));
  const years = [...new Set(ready.map((r) => r.orderedAt?.getFullYear() ?? 0))];
  return years.map((y) => ({ year: y, reports: ready.filter((r) => (r.orderedAt?.getFullYear() ?? 0) === y) }));
}
/** The same parameter across every checkup, oldest first. */
export function series(reports: Report[], fieldId: number) {
  return reports
    .filter((r) => r.status === 'ready')
    .flatMap((r) => r.params.filter((p) => p.fieldId === fieldId && p.num !== null).map((p) => ({ r, p, t: r.orderedAt?.getTime() ?? 0 })))
    .sort((a, b) => a.t - b.t);
}
