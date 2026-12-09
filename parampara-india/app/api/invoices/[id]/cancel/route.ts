import { NextRequest } from "next/server";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";
import { cancelInvoiceAndRestoreStock } from "@/lib/inventory/invoice-sync";

export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { id } = await params;
    const cancelled = await prisma.$transaction((tx) =>
      cancelInvoiceAndRestoreStock(tx, {
        invoiceId: id,
        userId: session.user.id,
      })
    );

    return SuccessResponse({ data: cancelled });
  } catch (error) {
    return handleApiError(error);
  }
}
