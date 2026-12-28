// ----------------------------------------------------------------------

export type ConsultationRequestStatusName =
  | 'new'
  | 'reviewed'
  | 'sent'
  | 'invoiced'
  | 'accepted'
  | 'rejected'
  | 'expired'
  | 'cancelled';

export interface IInvoice {
  amount: number;
  state: 'pending' | 'paid' | 'cancelled';
  expires_at: string | null;
}

// Status can come as a string or an object from the API
export type ConsultationRequestStatusRaw =
  | ConsultationRequestStatusName
  | { code: number; name: string }
  | { [key: string]: any };

export interface IConsultationRequest {
  id: number;
  client_id: number;
  client_name: string;
  client_phone: string;
  // null when the client only described the problem (operator picks the doctor)
  category: { id: number; title_uz: string; title_ru: string; title_en: string } | null;
  service: { id: number; title_uz: string; title_ru: string; title_en: string; price: number } | null;
  // picked by the client on a doctor's page, or assigned by the operator with the invoice
  doctor: { id: number; fullname_uz: string; fullname_ru: string; fullname_en: string; avatar: string | null } | null;
  description: string;
  files: string[];
  status: ConsultationRequestStatusRaw;
  order_id: number | null;
  invoice: IInvoice | null;
  accepted_at: string | null;
  visit_at: string | null;
  created_at: string;
}

// Backend status codes -> this panel's names (backend names differ, e.g. 0 is "sent")
const STATUS_BY_CODE: Record<number, ConsultationRequestStatusName> = {
  0: 'new',
  1: 'reviewed',
  2: 'invoiced',
  3: 'accepted',
  [-1]: 'rejected',
  [-2]: 'expired',
  [-3]: 'cancelled',
};

// Helper to extract status name string from whatever format the API returns
export function getStatusName(status: ConsultationRequestStatusRaw): ConsultationRequestStatusName {
  if (typeof status === 'string') return status as ConsultationRequestStatusName;
  if (typeof status === 'object' && status !== null) {
    const obj = status as Record<string, any>;
    if (typeof obj.code === 'number' && STATUS_BY_CODE[obj.code]) return STATUS_BY_CODE[obj.code];
    return (obj.name || obj.value || obj.status || 'new') as ConsultationRequestStatusName;
  }
  return 'new';
}

export interface IVisit {
  doctor_id: number;
  visit_at: string; // ISO with timezone
}

export interface IConsultationRequestPagination {
  items: IConsultationRequest[];
  total: number;
  page: number;
  per_page: number;
}

export interface ISendInvoiceResponse {
  message: string;
  request_id: number;
  order_id: number;
  amount: number;
  expires_at: string;
  checkout_url_payme: string;
  checkout_url_click: string;
}
