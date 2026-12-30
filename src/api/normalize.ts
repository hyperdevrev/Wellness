import type { Flag, Param, RawDetail, RawListItem, Report } from './types';

const num = (s: unknown): number | null => {
  if (s === null || s === undefined) return null;
  const t = String(s).trim();
  if (!t || !/^-?\d*\.?\d+$/.test(t)) return null;
  return Number(t);
};
/** The document uses "0" for panic values that are not set. */
const panic = (s: string) => { const n = num(s); return n === null || n === 0 ? null : n; };

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/**
 * Reads "06/02/2026  9:23AM", "06-02-2026 03:42:00" and "2025-12-16".
 * Day-first is assumed for the first two (Indian format). The document does not say; see the API analysis.
 */
export function parseDate(s: string | null | undefined): Date | null {
  if (!s) return null;
  const t = s.trim().replace(/\s+/g, ' ');
  let m = t.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (m) return valid(+m[1], +m[2], +m[3], 0, 0);
  m = t.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})(?: (\d{1,2}):(\d{2})(?::\d{2})? ?([AP]M)?)?$/i);
  if (!m) return null;
  let h = m[4] ? +m[4] : 0;
  if (m[6]) { const pm = m[6].toUpperCase() === 'PM'; if (h === 12) h = pm ? 12 : 0; else if (pm) h += 12; }
  return valid(+m[3], +m[2], +m[1], h, m[5] ? +m[5] : 0);
}
function valid(y: number, mo: number, d: number, h: number, mi: number) {
  if (mo < 1 || mo > 12 || d < 1 || d > 31) return null;
  return new Date(y, mo - 1, d, h, mi);
}
export const showDate = (d: Date | null, time = false) => {
  if (!d) return 'Not given';
  const base = `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
  if (!time) return base;
  const h = d.getHours() % 12 || 12;
  return `${base}, ${h}:${String(d.getMinutes()).padStart(2, '0')} ${d.getHours() < 12 ? 'AM' : 'PM'}`;
};

export function flagOf(n: number | null, min: number | null, max: number | null, hospitalAbnormal: boolean, hospitalCritical: boolean, pl: number | null, ph: number | null): Flag {
  if (n === null) return hospitalCritical ? 'critical' : 'text';
  if (hospitalCritical || (pl !== null && n <= pl) || (ph !== null && n >= ph)) return 'critical';
  if (min !== null && n < min) return 'low';
  if (max !== null && n > max) return 'high';
  if (min === null && max === null && hospitalAbnormal) return 'high';
  return 'normal';
}

export function normalizeParams(rows: RawDetail[]): Param[] {
  let section = '';
  return [...rows]
    .sort((a, b) => (num(a.SequenceNo) ?? 0) - (num(b.SequenceNo) ?? 0))
    .flatMap((r): Param[] => {
      // "H" rows are headings (for example "Differential Leucocyte Count"), not results.
      if (r.FieldType === 'H') { section = r.FieldName; return []; }
      const n = num(r.Result), min = num(r.MinValue), max = num(r.MaxValue);
      const pl = panic(r.MinPanicValue), ph = panic(r.MaxPanicValue);
      const ha = String(r.AbnormalValue) === '1', hc = String(r.CriticalValue) === '1';
      return [{
        key: `${r.FieldId}-${r.SequenceNo}`, fieldId: r.FieldId, seq: num(r.SequenceNo) ?? 0, name: r.FieldName.trim(),
        value: r.Result || (r.ValueWordProcessor ?? ''), num: n, unit: r.UnitName ?? '', min, max, panicLow: pl, panicHigh: ph,
        refText: r.ReferenceRange ?? '', flag: flagOf(n, min, max, ha, hc, pl, ph), hospitalAbnormal: ha, hospitalCritical: hc, section, raw: r,
      }];
    });
}

/** Groups detail rows into one report per lab number and service. */
export function reportsFromDetails(rows: RawDetail[], list?: RawListItem): Report[] {
  const groups = new Map<string, RawDetail[]>();
  rows.forEach((r) => { const k = `${r.LabNo}-${r.ServiceId}`; groups.set(k, [...(groups.get(k) ?? []), r]); });
  return [...groups.entries()].map(([k, g]) => {
    const f = g[0];
    const pdf = g.map((r) => r.PDFURL || r.PDFURLMVC || '').find(Boolean) ?? '';
    return {
      id: k, serviceName: f.ServiceName, source: f.Source, station: list?.stationName ?? 'Laboratory', status: 'ready', statusText: 'Report ready',
      labNo: String(f.LabNo), diagSampleId: String(f.DiagSampleId), serviceId: f.ServiceId,
      orderedAt: parseDate(f.OrderDate), reportedAt: parseDate(f.EncodedDate), orderedText: f.OrderDate, reportedText: f.EncodedDate,
      pdfUrl: pdf, params: normalizeParams(g), list,
    };
  });
}

export function pendingFromList(it: RawListItem): Report {
  return {
    id: `${it.labNo}-${it.serviceId}`, serviceName: it.serviceName, source: it.opip === 'I' ? 'IPD' : 'OPD', station: it.stationName,
    status: 'pending', statusText: it.status || 'Not ready', labNo: String(it.labNo), diagSampleId: String(it.diagSampleId), serviceId: it.serviceId,
    orderedAt: parseDate(it.encodedDate), reportedAt: null, orderedText: it.encodedDate, reportedText: '', pdfUrl: '', params: [], list: it,
  };
}

/** Request body for PatientLabInfoDetails, built from a PatientlabInfo record. The mapping is our reading and needs the hospital's confirmation. */
export const detailRequestFrom = (it: RawListItem) => ({
  DiagSampleId: String(it.diagSampleId), FacilityId: Number(it.facilityCode), HospitalId: Number(it.hospitalLocationId),
  LabNo: String(it.labNo), OPIP: it.opip, RegistrationId: Number(it.registrationId), ServiceId: it.serviceId,
});

export const counts = (r: Report) => {
  const p = r.params;
  return {
    total: p.length,
    out: p.filter((x) => x.flag === 'high' || x.flag === 'low' || x.flag === 'critical').length,
    critical: p.filter((x) => x.flag === 'critical').length,
    agree: p.filter((x) => x.num !== null && (x.flag !== 'normal') === x.hospitalAbnormal).length,
    numeric: p.filter((x) => x.num !== null).length,
  };
};
