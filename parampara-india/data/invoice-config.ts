import { ADDRESS, CONTACT_EMAIL, PHONES, SITE_NAME } from "@/data/site";

export const companyDetails = {
  name: SITE_NAME,
  address: [
    ADDRESS.streetAddress,
    `${ADDRESS.locality}, ${ADDRESS.region} - ${ADDRESS.postalCode}`,
    `Phone: ${PHONES[0].display}`,
    `Email: ${CONTACT_EMAIL}`,
  ].join("\n"),
};

export const bankDetails = {
  customerName: "PARAMPARA INDIA",
  accountNumber: "0234202500001301",
  ifsc: "KARB0000234",
  branch: "BENGALURU-JUDICIAL LAYOUT",
  micr: "560052125",
};

export interface InvoiceProductOption {
  id: string;
  model: string;
  description: string;
}

export const PRODUCTS: InvoiceProductOption[] = [
  { id: "w1", model: "W1", description: "Wood Gasifier Stove" },
  { id: "w1a", model: "W1A", description: "Wood Gasifier Stove" },
  { id: "w2", model: "W2", description: "Wood Gasifier Stove" },
  { id: "w3", model: "W3", description: "Wood Gasifier Stove" },
  { id: "w4", model: "W4", description: "Wood Gasifier Stove" },
  { id: "w6", model: "W6", description: "Wood Gasifier Stove" },
  { id: "w8", model: "W8", description: "Wood Gasifier Stove" },
];
