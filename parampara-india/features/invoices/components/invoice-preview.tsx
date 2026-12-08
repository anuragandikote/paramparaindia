import { bankDetails, companyDetails } from "@/data/invoice-config";
import type { InvoiceData } from "@/types/invoice";

interface InvoicePreviewProps {
  invoice: InvoiceData;
  subtotalExclGst: number;
  tax: number;
  total: number;
  isKarnataka: boolean;
}

function formatInrDecimal(amount: number) {
  return `₹${amount.toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function InvoicePreview({
  invoice,
  subtotalExclGst,
  tax,
  total,
  isKarnataka,
}: InvoicePreviewProps) {
  const cgst = isKarnataka ? tax / 2 : 0;
  const sgst = isKarnataka ? tax / 2 : 0;
  const igst = isKarnataka ? 0 : tax;

  return (
    <div className="mt-8 flex justify-center overflow-x-auto pb-8">
      <div
        id="invoice-preview"
        className="w-full max-w-[794px] overflow-hidden rounded-xl border border-stone-200 bg-white text-stone-900 shadow-xl"
      >
        {/* Top Brand Accent Bar */}
        <div className="h-2 w-full bg-[#C2410C]" />

        <div className="p-8 md:p-10">
          {/* Header */}
          <div className="flex flex-col justify-between gap-6 border-b border-stone-200 pb-6 sm:flex-row sm:items-start">
            <div className="flex items-start gap-4">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/images/logo.png"
                alt="Parampara India"
                className="h-12 w-auto object-contain"
              />
              <div>
                <h2 className="text-lg font-bold tracking-tight text-stone-900">
                  {companyDetails.name}
                </h2>
                <p className="mt-0.5 text-xs text-stone-500">
                  Wood Gasifier Stoves · Bengaluru, India
                </p>
              </div>
            </div>

            <div className="sm:text-right">
              <span className="inline-block rounded-md bg-stone-900 px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">
                Tax Invoice
              </span>
              <p className="mt-2 text-lg font-bold text-stone-900">
                {invoice.invoiceNumber}
              </p>
              <div className="mt-1.5 space-y-0.5 text-xs text-stone-600">
                <p>
                  <span className="font-semibold text-stone-800">Issue Date:</span>{" "}
                  {invoice.invoiceDate}
                </p>
                <p>
                  <span className="font-semibold text-stone-800">Due Date:</span>{" "}
                  {invoice.dueDate}
                </p>
              </div>
            </div>
          </div>

          {/* Place of Supply Banner */}
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-lg border border-orange-200 bg-orange-50/70 px-4 py-2 text-xs">
            <span className="font-semibold text-stone-800">
              Place of Supply:{" "}
              <span className="text-[#C2410C]">
                {invoice.billTo.state || "Karnataka"}
              </span>
            </span>
            <span className="font-medium text-stone-700">
              {isKarnataka
                ? "Intra-State Supply — CGST (2.5%) + SGST (2.5%)"
                : "Inter-State Supply — IGST (5%)"}
            </span>
          </div>

          {/* Bill From / Bill To */}
          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            <div className="rounded-lg border border-stone-200 bg-stone-50/60 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Bill From
              </p>
              <p className="mt-1.5 text-sm font-bold text-stone-900">
                {companyDetails.name}
              </p>
              <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-stone-600">
                {companyDetails.address}
              </p>
            </div>

            <div className="rounded-lg border border-stone-200 bg-stone-50/60 p-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                Bill To
              </p>
              <p className="mt-1.5 text-sm font-bold text-stone-900">
                {invoice.billTo.name || "Customer Name"}
              </p>
              {invoice.billTo.address && (
                <p className="mt-1 whitespace-pre-line text-xs leading-relaxed text-stone-600">
                  {invoice.billTo.address}
                </p>
              )}
              {(invoice.billTo.city || invoice.billTo.state || invoice.billTo.pincode) && (
                <p className="mt-1 text-xs text-stone-700">
                  {[
                    [invoice.billTo.city, invoice.billTo.state]
                      .filter(Boolean)
                      .join(", "),
                    invoice.billTo.pincode,
                  ]
                    .filter(Boolean)
                    .join(" - ")}
                </p>
              )}
              {invoice.billTo.phone && (
                <p className="mt-1 text-xs text-stone-600">
                  Phone: {invoice.billTo.phone}
                </p>
              )}
              {invoice.billTo.email && (
                <p className="mt-0.5 text-xs text-stone-600">
                  Email: {invoice.billTo.email}
                </p>
              )}
              {invoice.billTo.gstNumber && (
                <p className="mt-1 inline-block rounded bg-white px-2 py-0.5 text-xs font-semibold text-stone-800 border border-stone-200">
                  GSTIN: {invoice.billTo.gstNumber}
                </p>
              )}
            </div>
          </div>

          {/* Line Items */}
          <div className="mt-6 overflow-hidden rounded-lg border border-stone-200">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="bg-stone-900 text-white">
                  <th className="px-3 py-2.5 font-semibold">#</th>
                  <th className="px-3 py-2.5 font-semibold">Description</th>
                  <th className="px-3 py-2.5 font-semibold">Model</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Qty</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Rate</th>
                  <th className="px-3 py-2.5 text-right font-semibold">Taxable</th>
                  {isKarnataka ? (
                    <>
                      <th className="px-3 py-2.5 text-right font-semibold">CGST 2.5%</th>
                      <th className="px-3 py-2.5 text-right font-semibold">SGST 2.5%</th>
                    </>
                  ) : (
                    <th className="px-3 py-2.5 text-right font-semibold">IGST 5%</th>
                  )}
                  <th className="px-3 py-2.5 text-right font-semibold">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-200 tabular-nums">
                {invoice.lineItems.map((item, idx) => {
                  const lineTotal = (Number(item.quantity) || 0) * (Number(item.rate) || 0);
                  const taxableValue = lineTotal / 1.05;
                  const gstAmount = lineTotal - taxableValue;
                  return (
                    <tr key={item.id} className="even:bg-stone-50/70">
                      <td className="px-3 py-2.5 text-stone-500">{idx + 1}</td>
                      <td className="px-3 py-2.5 font-medium text-stone-900">
                        {item.description || "—"}
                      </td>
                      <td className="px-3 py-2.5 font-medium text-stone-700">
                        {item.model || "—"}
                      </td>
                      <td className="px-3 py-2.5 text-right text-stone-800">
                        {item.quantity}
                      </td>
                      <td className="px-3 py-2.5 text-right text-stone-800">
                        {formatInrDecimal(item.rate)}
                      </td>
                      <td className="px-3 py-2.5 text-right text-stone-700">
                        {formatInrDecimal(taxableValue)}
                      </td>
                      {isKarnataka ? (
                        <>
                          <td className="px-3 py-2.5 text-right text-stone-700">
                            {formatInrDecimal(gstAmount / 2)}
                          </td>
                          <td className="px-3 py-2.5 text-right text-stone-700">
                            {formatInrDecimal(gstAmount / 2)}
                          </td>
                        </>
                      ) : (
                        <td className="px-3 py-2.5 text-right text-stone-700">
                          {formatInrDecimal(gstAmount)}
                        </td>
                      )}
                      <td className="px-3 py-2.5 text-right font-semibold text-stone-900">
                        {formatInrDecimal(lineTotal)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* Totals Box */}
          <div className="mt-5 flex justify-end">
            <div className="w-full rounded-lg border border-stone-200 bg-stone-50 p-4 text-xs tabular-nums sm:w-80">
              <div className="flex items-center justify-between py-1 text-stone-600">
                <span>Subtotal (excl. GST)</span>
                <span className="font-medium text-stone-900">
                  {formatInrDecimal(subtotalExclGst)}
                </span>
              </div>
              {isKarnataka ? (
                <>
                  <div className="flex items-center justify-between py-1 text-stone-600">
                    <span>CGST (2.5%)</span>
                    <span className="font-medium text-stone-900">
                      {formatInrDecimal(cgst)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between py-1 text-stone-600">
                    <span>SGST (2.5%)</span>
                    <span className="font-medium text-stone-900">
                      {formatInrDecimal(sgst)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="flex items-center justify-between py-1 text-stone-600">
                  <span>IGST (5%)</span>
                  <span className="font-medium text-stone-900">
                    {formatInrDecimal(igst)}
                  </span>
                </div>
              )}
              <div className="mt-2 flex items-center justify-between border-t border-stone-300 pt-2.5 text-sm font-bold text-stone-900">
                <span>Total (incl. GST)</span>
                <span className="text-base text-[#C2410C]">
                  {formatInrDecimal(total)}
                </span>
              </div>
            </div>
          </div>

          {/* Bank Details & Notes / Signatory */}
          <div className="mt-8 grid gap-6 border-t border-stone-200 pt-6 sm:grid-cols-12">
            <div className="rounded-lg border border-stone-200 bg-stone-50/70 p-4 sm:col-span-7">
              <p className="text-[11px] font-bold uppercase tracking-wider text-stone-600">
                Bank Details for Payment
              </p>
              <dl className="mt-2.5 grid gap-x-4 gap-y-1.5 text-xs sm:grid-cols-2">
                <div>
                  <dt className="text-stone-500">Account Name</dt>
                  <dd className="font-semibold text-stone-900">
                    {bankDetails.customerName}
                  </dd>
                </div>
                <div>
                  <dt className="text-stone-500">Account Number</dt>
                  <dd className="font-semibold text-stone-900">
                    {bankDetails.accountNumber}
                  </dd>
                </div>
                <div>
                  <dt className="text-stone-500">IFSC Code</dt>
                  <dd className="font-semibold text-stone-900">{bankDetails.ifsc}</dd>
                </div>
                <div>
                  <dt className="text-stone-500">MICR Code</dt>
                  <dd className="font-semibold text-stone-900">{bankDetails.micr}</dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-stone-500">Branch</dt>
                  <dd className="font-semibold text-stone-900">{bankDetails.branch}</dd>
                </div>
              </dl>
            </div>

            <div className="flex flex-col justify-between sm:col-span-5">
              {invoice.notes.trim() ? (
                <div className="rounded-lg border border-stone-200 p-4">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-stone-600">
                    Notes / Terms &amp; Conditions
                  </p>
                  <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-stone-600">
                    {invoice.notes}
                  </p>
                </div>
              ) : (
                <div />
              )}

              <div className="mt-6 text-right">
                <p className="text-xs font-semibold text-stone-800">
                  For {companyDetails.name}
                </p>
                <div className="mt-8 border-t border-stone-300 pt-1.5 text-[11px] text-stone-500">
                  Authorised Signatory
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
