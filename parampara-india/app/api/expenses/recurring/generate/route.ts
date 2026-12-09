import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";
import { advanceDueDate, getKolkataToday } from "@/lib/expenses/recurrence";
import { writeAuditLog } from "@/lib/inventory/ledger";

export async function POST() {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const todayKolkata = getKolkataToday();

    const templates = await prisma.recurringExpense.findMany({
      where: {
        isActive: true,
        autoGenerate: true,
        nextDueDate: { lte: todayKolkata },
      },
    });

    let generatedCount = 0;

    await prisma.$transaction(async (tx) => {
      for (const tpl of templates) {
        let due = tpl.nextDueDate;
        let safety = 0;

        while (
          due <= todayKolkata &&
          (!tpl.endDate || due <= tpl.endDate) &&
          safety < 36
        ) {
          safety += 1;
          const occurrenceKey = `${tpl.id}:${due}`;

          const existing = await tx.operatingExpense.findUnique({
            where: { occurrenceKey },
            select: { id: true },
          });

          if (!existing) {
            await tx.operatingExpense.create({
              data: {
                expenseDate: due,
                categoryId: tpl.categoryId,
                vendorId: tpl.vendorId,
                payeeName: tpl.payeeName,
                description: `${tpl.name} — ${tpl.description}`,
                amountExclGst: tpl.amountExclGst,
                gstAmount: tpl.gstAmount,
                totalAmount: tpl.totalAmount,
                paymentStatus: "UNPAID", // Expense recognized; payment recorded separately
                recurringExpenseId: tpl.id,
                occurrenceKey,
                notes: tpl.notes,
                createdById: session.user.id,
              },
            });
            generatedCount += 1;
          }

          due = advanceDueDate(due, tpl.frequency, tpl.customIntervalDays);
        }

        const stillActive = !tpl.endDate || due <= tpl.endDate;
        await tx.recurringExpense.update({
          where: { id: tpl.id },
          data: {
            nextDueDate: due,
            isActive: stillActive,
          },
        });
      }

      if (generatedCount > 0) {
        await writeAuditLog(tx, {
          userId: session.user.id,
          action: "RECURRING_EXPENSES_GENERATE",
          entity: "RecurringExpense",
          newData: { todayKolkata, generatedCount },
        });
      }
    });

    return SuccessResponse({
      data: { todayKolkata, generatedCount },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
