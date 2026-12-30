import { demoHistory } from './history';
import { counts, detailRequestFrom, pendingFromList, reportsFromDetails } from './normalize';
import { SAMPLE_DETAIL, SAMPLE_DETAIL_REQUEST, SAMPLE_LIST, SAMPLE_LIST_QUERY, SAMPLE_TOKEN } from './sample';
import type { CallLog, DetailRequest, DetailResponse, ListResponse, Report, TokenResponse } from './types';

export interface LiveConfig {
  baseUrl: string; userName: string; password: string;
  registrationNo: string; fromDate: string; toDate: string; encounterType: string; encounterId: string;
}
export interface RunResult { ok: boolean; reports: Report[]; log: CallLog[]; error?: string; checks: Check[] }
export interface Check { ok: boolean | null; title: string; text: string }

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function call<T>(log: CallLog[], step: string, method: 'GET' | 'POST', url: string, path: string, body: unknown, token?: string): Promise<T> {
  const t0 = Date.now();
  const ctl = new AbortController();
  const timer = setTimeout(() => ctl.abort(), 20000);
  try {
    const res = await fetch(url, {
      method, signal: ctl.signal,
      headers: { Accept: 'application/json', ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
    });
    const text = await res.text();
    let json: unknown = text;
    try { json = JSON.parse(text); } catch { /* keep text */ }
    log.push({ step, method, path, ok: res.ok, ms: Date.now() - t0, note: `HTTP ${res.status}`, body: hide(body), response: json });
    if (!res.ok) throw new Error(`${step} returned HTTP ${res.status}`);
    return json as T;
  } catch (e) {
    const msg = e instanceof Error ? (e.name === 'AbortError' ? 'No answer within 20 seconds' : e.message) : String(e);
    if (!log.find((l) => l.step === step)) log.push({ step, method, path, ok: false, ms: Date.now() - t0, note: msg, body: hide(body) });
    throw new Error(msg.includes('HTTP') ? msg : `${step}: ${msg}. Check the address, network access (office Wi-Fi or VPN) and that the server uses https.`);
  } finally { clearTimeout(timer); }
}
/** Never show the password in the on-screen log. */
const hide = (b: unknown) => (b && typeof b === 'object' && 'password' in b ? { ...(b as object), password: '••••••' } : b);

/** Sample mode: replays the document's responses through the same steps and mapping as live mode. */
export async function runSample(): Promise<RunResult> {
  const log: CallLog[] = [];
  await wait(450);
  log.push({ step: 'Token', method: 'POST', path: '/api/Token/GetToken', ok: true, ms: 0, note: 'Document sample', body: { userName: '<API_USERNAME>', password: '••••••' }, response: SAMPLE_TOKEN });
  await wait(450);
  const q = new URLSearchParams(SAMPLE_LIST_QUERY).toString();
  log.push({ step: 'Patient lab info', method: 'GET', path: `/api/VCP/PatientlabInfo?${q}`, ok: true, ms: 0, note: `${SAMPLE_LIST.data.length} record (MRI, outside the pilot)`, response: SAMPLE_LIST });
  await wait(450);
  log.push({ step: 'Lab info details', method: 'POST', path: '/api/VCP/PatientLabInfoDetails', ok: true, ms: 0, note: `${SAMPLE_DETAIL.DoctorLabDetails.length} rows (document sample)`, body: SAMPLE_DETAIL_REQUEST, response: SAMPLE_DETAIL });
  // The list sample is an MRI, which is outside the pilot (laboratory reports only), so only the CBC is shown.
  const current = reportsFromDetails(SAMPLE_DETAIL.DoctorLabDetails);
  return { ok: true, reports: [...current, ...demoHistory()], log, checks: checksFor(current, SAMPLE_DETAIL, true) };
}

/** Live mode: Token → PatientlabInfo → PatientLabInfoDetails for each record. */
export async function runLive(c: LiveConfig, onStep?: (log: CallLog[]) => void): Promise<RunResult> {
  const log: CallLog[] = [];
  const base = c.baseUrl.trim().replace(/\/+$/, '');
  const step = () => onStep?.([...log]);
  try {
    if (!/^https?:\/\//.test(base)) throw new Error('Enter the API address, starting with https://');
    const tok = await call<TokenResponse>(log, 'Token', 'POST', `${base}/api/Token/GetToken`, '/api/Token/GetToken', { userName: c.userName, password: c.password });
    step();
    if (!tok?.access_token) throw new Error('Token: no access_token in the answer');
    const query = new URLSearchParams({ registrationNo: c.registrationNo, fromDate: c.fromDate, toDate: c.toDate, encounterType: c.encounterType, encounterId: c.encounterId });
    [...query.keys()].forEach((k) => { if (!query.get(k)) query.delete(k); });
    const listPath = `/api/VCP/PatientlabInfo?${query}`;
    const list = await call<ListResponse>(log, 'Patient lab info', 'GET', base + listPath, listPath, undefined, tok.access_token);
    step();
    // Radiology (labType "X", for example MRI) is outside the pilot, which covers laboratory reports only.
    const items = (Array.isArray(list?.data) ? list.data : []).filter((x) => x.labType !== 'X' && !/radiolog|imaging/i.test(x.stationName ?? ''));
    const reports: Report[] = [];
    const rows: DetailResponse = { DoctorLabDetails: [], status: '', errorCode: 0, message: '', flag: null, getId: null, visitType: null };
    for (const it of items) {
      if (/not/i.test(it.status)) { reports.push(pendingFromList(it)); continue; }
      const body: DetailRequest = detailRequestFrom(it);
      const d = await call<DetailResponse>(log, `Lab info details · ${it.serviceName}`, 'POST', `${base}/api/VCP/PatientLabInfoDetails`, '/api/VCP/PatientLabInfoDetails', body, tok.access_token);
      step();
      const got = Array.isArray(d?.DoctorLabDetails) ? d.DoctorLabDetails : [];
      rows.DoctorLabDetails.push(...got);
      if (got.length) reports.push(...reportsFromDetails(got, it)); else reports.push(pendingFromList(it));
    }
    return { ok: true, reports, log, checks: checksFor(reports, rows, false) };
  } catch (e) {
    return { ok: false, reports: [], log, error: e instanceof Error ? e.message : String(e), checks: [] };
  }
}

/** Live check of the document's own details request, without the list call. */
export async function runDetailOnly(c: LiveConfig, body: DetailRequest): Promise<RunResult> {
  const log: CallLog[] = [];
  const base = c.baseUrl.trim().replace(/\/+$/, '');
  try {
    if (!/^https?:\/\//.test(base)) throw new Error('Enter the API address, starting with https://');
    const tok = await call<TokenResponse>(log, 'Token', 'POST', `${base}/api/Token/GetToken`, '/api/Token/GetToken', { userName: c.userName, password: c.password });
    const d = await call<DetailResponse>(log, 'Lab info details', 'POST', `${base}/api/VCP/PatientLabInfoDetails`, '/api/VCP/PatientLabInfoDetails', body, tok.access_token);
    const reports = reportsFromDetails(Array.isArray(d?.DoctorLabDetails) ? d.DoctorLabDetails : []);
    return { ok: true, reports, log, checks: checksFor(reports, d, false) };
  } catch (e) {
    return { ok: false, reports: [], log, error: e instanceof Error ? e.message : String(e), checks: [] };
  }
}

/** Data checks shown after each run, so the demo proves the data, not just the screens. */
export function checksFor(reports: Report[], d: DetailResponse, sample: boolean): Check[] {
  const ready = reports.filter((r) => r.status === 'ready');
  const all = ready.flatMap((r) => r.params);
  const c = ready.map(counts).reduce((a, x) => ({ total: a.total + x.total, out: a.out + x.out, critical: a.critical + x.critical, agree: a.agree + x.agree, numeric: a.numeric + x.numeric }), { total: 0, out: 0, critical: 0, agree: 0, numeric: 0 });
  const rows = d.DoctorLabDetails ?? [];
  const pdf = ready.filter((r) => r.pdfUrl).length;
  return [
    { ok: rows.length > 0, title: 'Results arrive as values', text: `${rows.length} rows received, ${c.total} results read, ${c.numeric} of them numeric.` },
    { ok: all.every((p) => p.num === null || (p.min !== null && p.max !== null)), title: 'Every result has a range', text: `${all.filter((p) => p.min !== null && p.max !== null).length} of ${all.length} results carry a minimum and maximum.` },
    { ok: c.agree === c.numeric, title: "Hospital flags match the ranges", text: `${c.agree} of ${c.numeric} results: the hospital's abnormal flag agrees with the range check.` },
    { ok: c.out >= 0, title: 'Out-of-range values found', text: `${c.out} out of range, ${c.critical} critical.` },
    { ok: pdf > 0 ? true : false, title: 'Hospital PDF available', text: pdf ? `${pdf} report(s) have a PDF link.` : 'PDFURL is empty. The app makes the PDF from the digitised values instead.' },
    { ok: rows.length === 0 ? null : !!rows[0].Provider, title: 'Reporting doctor named', text: rows.length && rows[0].Provider ? rows[0].Provider : 'Provider is empty: no pathologist or sign-off in the data.' },
    { ok: false, title: 'Patient identity in the response', text: 'No name, age, gender or employee code is returned. The app relies on the registration number it asked for.' },
    ...(sample ? [{ ok: null, title: 'Source of this data', text: "Sample responses copied from the hospital's API document. Not live hospital data." }] : []),
  ];
}
