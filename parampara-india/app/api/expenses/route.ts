import { NextRequest } from "next/server";
import { z } from "zod";
import { ExpenseCategory, PaymentMethod, PaymentStatus } from "@prisma/client";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";
import { getKolkataToday } from "@/lib/expenses/recurrence";

const expenseSchema = z.object({
  expenseDate: z.string().min(1, "Expense date is required"),
  categoryId: z.string().optional().nullable(),
  category: z.nativeEnum(ExpenseCategory).default(ExpenseCategory.OTHER),
  vendorId: z.string().optional().nullable(),
  payeeName: z.string().trim().optional().nullable(),
  description: z.string().trim().min(1, "Description is required"),
  amountExclGst: z.number().min(0),
  gstAmount: z.number().min(0).default(0),
  paymentStatus: z.nativeEnum(PaymentStatus).default(PaymentStatus.UNPAID),
  paymentMethod: z.nativeEnum(PaymentMethod).default(PaymentMethod.BANK_TRANSFER),
  paymentReference: z.string().trim().optional().nullable(),
  paidDate: z.string().trim().optional().nullable(),
  notes: z.string().trim().optional().nullable(),
});

export async function GET() {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const today = getKolkataToday();
    const currentMonth = today.slice(0, 7);

    const [expenses, recurringTemplates] = await Promise.all([
      prisma.operatingExpense.findMany({
        include: {
          vendor: { select: { id: true, name: true } },
          categoryConfig: { select: { id: true, name: true } },
        },
        orderBy: [{ expenseDate: "desc" }, { createdAt: "desc" }],
        take: 200,
      }),
      prisma.recurringExpense.findMany({
        where: { isActive: true },
        include: {
          categoryConfig: { select: { id: true, name: true } },
        },
      }),
    ]);

    const todayExpenses = expenses
      .filter((e) => e.expenseDate === today)
      .reduce((s, e) => s + Number(e.amountExclGst), 0);

    const thisMonthExpenses = expenses
      .filter((e) => e.expenseDate.startsWith(currentMonth))
      .reduce((s, e) => s + Number(e.amountExclGst), 0);

    const pendingExpenses = expenses
      .filter((e) => e.paymentStatus === "UNPAID")
      .reduce((s, e) => s + Number(e.totalAmount), 0);

    // Recurring commitments are tracked separately from actual expenses
    const recurringCommitmentsCount = recurringTemplates.length;
    const recurringCommitmentsTotal = recurringTemplates.reduce(
      (s, r) => s + Number(r.amountExclGst),
      0
    );

    const categoryMap = new Map<string, number>();
    const monthMap = new Map<string, number>();

    for (const e of expenses) {
      const catName = e.categoryConfig?.name || e.category.replace(/_/g, " ");
      categoryMap.set(catName, (categoryMap.get(catName) || 0) + Number(e.amountExclGst));

      const mKey = e.expenseDate.slice(0, 7);
      monthMap.set(mKey, (monthMap.get(mKey) || 0) + Number(e.amountExclGst));
    }

    const categoryBreakdown = Array.from(categoryMap.entries())
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);

    const monthlyTrends = Array.from(monthMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-12)
      .map(([month, amount]) => ({ month, amount }));

    return SuccessResponse({
      data: {
        expenses,
        summary: {
          today,
          todayExpenses,
          thisMonthExpenses,
          pendingExpenses,
          recurringCommitmentsCount,
          recurringCommitmentsTotal,
          categoryBreakdown,
          monthlyTrends,
        },
      },
    });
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
    const parsed = expenseSchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid expense payload",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const d = parsed.data;
    const totalAmount = Number((d.amountExclGst + d.gstAmount).toFixed(2));

    const expense = await prisma.operatingExpense.create({
      data: {
        expenseDate: d.expenseDate,
        categoryId: d.categoryId || null,
        category: d.category,
        vendorId: d.vendorId || null,
        payeeName: d.payeeName || null,
        description: d.description,
        amountExclGst: Number(d.amountExclGst.toFixed(2)),
        gstAmount: Number(d.gstAmount.toFixed(2)),
        totalAmount,
        paymentStatus: d.paymentStatus,
        paymentMethod: d.paymentMethod,
        paymentReference: d.paymentReference || null,
        paidDate:
          d.paymentStatus === "PAID" ? d.paidDate || d.expenseDate : null,
        notes: d.notes || null,
        createdById: session.user.id,
      },
      include: {
        vendor: { select: { id: true, name: true } },
        categoryConfig: { select: { id: true, name: true } },
      },
    });

    return SuccessResponse({ data: expense, status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
