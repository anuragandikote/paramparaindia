export interface InvoiceBillTo {
  name: string;
  address: string;
  email: string;
  phone: string;
  gstNumber: string;
  pincode: string;
  city: string;
  state: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  model: string;
  quantity: number;
  rate: number;
}

export interface InvoiceData {
  invoiceNumber: string;
  invoiceDate: string;
  dueDate: string;
  billTo: InvoiceBillTo;
  lineItems: InvoiceLineItem[];
  notes: string;
}
