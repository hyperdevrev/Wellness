/** Shapes as published in the hospital API document. Numbers often arrive as strings. */
export interface TokenResponse { access_token: string; token_type: string; expires_in: number }

export interface DetailRequest {
  DiagSampleId: string; FacilityId: number; HospitalId: number; LabNo: string; OPIP: string; RegistrationId: number; ServiceId: number;
}

export interface RawDetail {
  Source: string; DiagSampleId: number; ServiceId: number; LabNo: number; ServiceName: string; StatusId: number; StatusColor: string;
  Result: string; ReferenceRange: string; IsSpecialRange: string; OrderDate: string; AbnormalValue: string; CriticalValue: string;
  StatusCode: string; Provider: string; UnitName: string; EncodedDate: string; ResultId: number; MinValue: string; MaxValue: string;
  MinPanicValue: string; MaxPanicValue: string; Symbol: string; FieldName: string; FieldId: number; ErrorMessage: string; MethodName: string;
  ServiceRemarks: string; ValueWordProcessor: string; FieldType: string; SequenceNo: string; PDFURL: string; PDFURLMVC: string | null; IsGraph: number;
}
export interface DetailResponse {
  DoctorLabDetails: RawDetail[]; status: string; errorCode: number | string; message: string;
  flag: unknown; getId: unknown; visitType: unknown;
}

export interface RawListItem {
  facilityCode: string; hospitalLocationId: string; registrationId: string; departmentId: number; serviceId: number; serviceName: string;
  status: string; encodedDate: string; labNo: number; orderid: number; diagSampleId: number; stationId: number; stationName: string;
  opip: string; accessionNo: string | null; encounterid: string; labType: string; reportingApplication: string;
}
export interface ListResponse { data: RawListItem[]; message: string; errorCode: string | number; status: string }

/* ---------- App model, after normalising ---------- */
export type Flag = 'normal' | 'high' | 'low' | 'critical' | 'text';

export interface Param {
  key: string; fieldId: number; seq: number; name: string; value: string; num: number | null; unit: string;
  min: number | null; max: number | null; panicLow: number | null; panicHigh: number | null; refText: string;
  flag: Flag; hospitalAbnormal: boolean; hospitalCritical: boolean; section: string; raw: RawDetail;
}

export interface Report {
  id: string; serviceName: string; source: string; station: string; status: 'ready' | 'pending'; statusText: string;
  labNo: string; diagSampleId: string; serviceId: number; orderedAt: Date | null; reportedAt: Date | null;
  orderedText: string; reportedText: string; pdfUrl: string; params: Param[]; list?: RawListItem;
  /** Made-up earlier checkup used only to demo history in sample mode. */
  demo?: boolean;
}

export interface Doctor { id: string; title: string; place: string; modes: ('In person' | 'Video call')[] }
export interface Appt { id: string; doctorId: string; mode: string; date: string; time: string; reportId: string; share: boolean; reason: string; status: 'booked' | 'cancelled' }

export interface CallLog {
  step: string; method: string; path: string; ok: boolean; ms: number; note: string; body?: unknown; response?: unknown;
}
