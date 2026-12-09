import { NextRequest } from "next/server";
import { z } from "zod";
import { PaymentMethod, PaymentStatus } from "@prisma/client";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";
import { getKolkataToday } from "@/lib/expenses/recurrence";

const patchExpenseSchema = z.object({
  paymentStatus: z.nativeEnum(PaymentStatus).optional(),
  paymentMethod: z.nativeEnum(PaymentMethod).optional(),
  paymentReference: z.string().trim().optional().nullable(),
  paidDate: z.string().trim().optional().nullable(),
  notes: z.string().trim().optional().nullable(),
});

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { id } = await params;
    const json = await request.json();
    const parsed = patchExpenseSchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid expense update payload",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const d = parsed.data;
    const updated = await prisma.operatingExpense.update({
      where: { id },
      data: {
        ...(d.paymentStatus !== undefined && { paymentStatus: d.paymentStatus }),
        ...(d.paymentMethod !== undefined && { paymentMethod: d.paymentMethod }),
        ...(d.paymentReference !== undefined && {
          paymentReference: d.paymentReference || null,
        }),
        ...(d.paymentStatus === "PAID" && {
          paidDate: d.paidDate || getKolkataToday(),
        }),
        ...(d.notes !== undefined && { notes: d.notes || null }),
      },
    });

    return SuccessResponse({ data: updated });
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
    await prisma.operatingExpense.delete({ where: { id } });
    return SuccessResponse({ data: { deleted: true } });
  } catch (error) {
    return handleApiError(error);
  }
}
