import { reportsFromDetails } from './normalize';
import { SAMPLE_DETAIL } from './sample';
import type { RawDetail, Report } from './types';

/**
 * DEMO ONLY. The hospital's API document has one report, so earlier checkups are made up here to show
 * the history and trend screens. They are marked demo in the app and never used in live mode.
 */
const EARLIER: { year: number; labNo: number; sample: number; values: Record<number, string> }[] = [
  { year: 2025, labNo: 1001207, sample: 3102, values: { 41: '13.6', 42: '5.21', 43: '40.8', 214: '78.1', 215: '26.1', 216: '33.5', 40: '9.8', 467: '68.0', 482: '26.0', 485: '1.8', 484: '3.9', 486: '0.3', 28: '352', 217: '13.9', 1492: '43.2', 1493: '15.6', 1204: '0.29' } },
  { year: 2024, labNo: 1000318, sample: 1204, values: { 41: '13.4', 42: '5.08', 43: '40.1', 214: '78.9', 215: '26.4', 216: '33.4', 40: '7.6', 467: '61.0', 482: '32.0', 485: '2.4', 484: '4.1', 486: '0.5', 28: '318', 217: '13.2', 1492: '42.0', 1493: '15.4', 1204: '0.26' } },
];

export function demoHistory(): Report[] {
  return EARLIER.flatMap((h) => {
    const rows: RawDetail[] = SAMPLE_DETAIL.DoctorLabDetails.map((r) => {
      if (r.FieldType === 'H') return { ...r, LabNo: h.labNo, DiagSampleId: h.sample, OrderDate: `06/02/${h.year}  9:10AM`, EncodedDate: `06-02-${h.year} 14:20:00` };
      const v = h.values[r.FieldId] ?? r.Result;
      const n = Number(v), out = n < Number(r.MinValue) || n > Number(r.MaxValue);
      return { ...r, Result: v, AbnormalValue: out ? '1' : '0', LabNo: h.labNo, DiagSampleId: h.sample, OrderDate: `06/02/${h.year}  9:10AM`, EncodedDate: `06-02-${h.year} 14:20:00` };
    });
    return reportsFromDetails(rows).map((r) => ({ ...r, demo: true }));
  });
}
