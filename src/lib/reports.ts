import type { InvoiceStatus } from "./invoices";

export type UnpaidInvoice = {
  id: string;
  number: string;
  concept: string;
  amount: number;
  dueDate: string; // "AAAA-MM-DD", ya es el día de Honduras
  status: InvoiceStatus;
  daysLate: number;
};

export type ClientReport = {
  clientId: string;
  clientName: string;
  total: number;
  invoices: UnpaidInvoice[];
};

export type UnpaidReport = {
  date: string;
  count: number;
  total: number;
  overdueTotal: number;
  clients: ClientReport[];
};

// "2026-12-18" -> "18/12/2026"
export const formatDay = (day: string) => day.split("-").reverse().join("/");
