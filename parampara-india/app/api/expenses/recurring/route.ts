import { NextRequest } from "next/server";
import { z } from "zod";
import { RecurrenceInterval } from "@prisma/client";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";

const recurringSchema = z.object({
  name: z.string().trim().min(1, "Name is required"),
  categoryId: z.string().optional().nullable(),
  description: z.string().trim().min(1, "Description is required"),
  amountExclGst: z.number().min(0),
  gstAmount: z.number().min(0).default(0),
  vendorId: z.string().optional().nullable(),
  payeeName: z.string().trim().optional().nullable(),
  frequency: z.nativeEnum(RecurrenceInterval).default(RecurrenceInterval.MONTHLY),
  customIntervalDays: z.number().int().min(1).optional().nullable(),
  startDate: z.string().min(1, "Start date is required"),
  nextDueDate: z.string().optional(),
  endDate: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
  autoGenerate: z.boolean().default(true),
  notes: z.string().trim().optional().nullable(),
});

export async function GET() {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const templates = await prisma.recurringExpense.findMany({
      include: {
        categoryConfig: { select: { id: true, name: true } },
        vendor: { select: { id: true, name: true } },
      },
      orderBy: [{ isActive: "desc" }, { nextDueDate: "asc" }],
    });

    return SuccessResponse({ data: templates });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const json = await request.json();
    const parsed = recurringSchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid recurring expense payload",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const d = parsed.data;
    const totalAmount = Number((d.amountExclGst + d.gstAmount).toFixed(2));

    const created = await prisma.recurringExpense.create({
      data: {
        name: d.name,
        categoryId: d.categoryId || null,
        description: d.description,
        amountExclGst: Number(d.amountExclGst.toFixed(2)),
        gstAmount: Number(d.gstAmount.toFixed(2)),
        totalAmount,
        vendorId: d.vendorId || null,
        payeeName: d.payeeName || null,
        frequency: d.frequency,
        customIntervalDays: d.frequency === "CUSTOM" ? d.customIntervalDays || 30 : null,
        startDate: d.startDate,
        nextDueDate: d.nextDueDate || d.startDate,
        endDate: d.endDate || null,
        isActive: d.isActive,
        autoGenerate: d.autoGenerate,
        notes: d.notes || null,
        createdById: session.user.id,
      },
      include: {
        categoryConfig: { select: { id: true, name: true } },
        vendor: { select: { id: true, name: true } },
      },
    });

    return SuccessResponse({ data: created, status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
