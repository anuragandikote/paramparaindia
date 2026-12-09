import { NextRequest } from "next/server";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";
import { reverseInvoiceStockOnDelete } from "@/lib/inventory/invoice-sync";
import { getSupabaseAdmin, INVOICES_BUCKET } from "@/lib/supabase/admin";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { id } = await params;
    const invoice = await prisma.invoice.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!invoice) {
      return ErrorResponse({ message: "Invoice not found", status: 404 });
    }

    return SuccessResponse({ data: invoice });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { id } = await params;
    const deletedInvoice = await prisma.$transaction(async (tx) => {
      const invoice = await tx.invoice.findUnique({
        where: { id },
        select: { id: true, invoiceNumber: true, pdfPath: true },
      });

      if (!invoice) {
        return null;
      }

      await reverseInvoiceStockOnDelete(tx, {
        invoiceId: invoice.id,
        invoiceNumber: invoice.invoiceNumber,
        userId: session.user.id,
      });

      await tx.invoice.delete({ where: { id } });
      return invoice;
    });

    if (!deletedInvoice) {
      return ErrorResponse({ message: "Invoice not found", status: 404 });
    }

    if (deletedInvoice.pdfPath) {
      try {
        await getSupabaseAdmin()
          .storage.from(INVOICES_BUCKET)
          .remove([deletedInvoice.pdfPath]);
      } catch {
        // Best-effort storage cleanup
      }
    }

    return SuccessResponse({ data: { deleted: true } });
  } catch (error) {
    return handleApiError(error);
  }
}
