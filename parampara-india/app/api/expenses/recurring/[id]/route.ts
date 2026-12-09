import { NextRequest } from "next/server";
import { z } from "zod";
import { RecurrenceInterval } from "@prisma/client";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";

const patchRecurringSchema = z.object({
  name: z.string().trim().min(1).optional(),
  categoryId: z.string().optional().nullable(),
  description: z.string().trim().min(1).optional(),
  amountExclGst: z.number().min(0).optional(),
  gstAmount: z.number().min(0).optional(),
  frequency: z.nativeEnum(RecurrenceInterval).optional(),
  customIntervalDays: z.number().int().min(1).optional().nullable(),
  nextDueDate: z.string().optional(),
  endDate: z.string().optional().nullable(),
  isActive: z.boolean().optional(),
  autoGenerate: z.boolean().optional(),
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
    const existing = await prisma.recurringExpense.findUnique({ where: { id } });
    if (!existing) {
      return ErrorResponse({ message: "Recurring schedule not found", status: 404 });
    }

    const json = await request.json();
    const parsed = patchRecurringSchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid recurring schedule update",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const d = parsed.data;
    const nextExcl = d.amountExclGst ?? Number(existing.amountExclGst);
    const nextGst = d.gstAmount ?? Number(existing.gstAmount);
    const totalAmount = Number((nextExcl + nextGst).toFixed(2));

    // Only updates the future schedule; historical generated expenses remain untouched
    const updated = await prisma.recurringExpense.update({
      where: { id },
      data: {
        ...(d.name !== undefined && { name: d.name }),
        ...(d.categoryId !== undefined && { categoryId: d.categoryId || null }),
        ...(d.description !== undefined && { description: d.description }),
        ...(d.amountExclGst !== undefined && { amountExclGst: nextExcl }),
        ...(d.gstAmount !== undefined && { gstAmount: nextGst }),
        totalAmount,
        ...(d.frequency !== undefined && { frequency: d.frequency }),
        ...(d.customIntervalDays !== undefined && {
          customIntervalDays: d.customIntervalDays,
        }),
        ...(d.nextDueDate !== undefined && { nextDueDate: d.nextDueDate }),
        ...(d.endDate !== undefined && { endDate: d.endDate || null }),
        ...(d.isActive !== undefined && { isActive: d.isActive }),
        ...(d.autoGenerate !== undefined && { autoGenerate: d.autoGenerate }),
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
    await prisma.recurringExpense.delete({ where: { id } });
    return SuccessResponse({ data: { deleted: true } });
  } catch (error) {
    return handleApiError(error);
  }
}
