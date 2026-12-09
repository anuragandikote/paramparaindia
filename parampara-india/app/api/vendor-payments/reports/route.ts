import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";

export async function GET() {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const today = new Date().toISOString().slice(0, 10);
    const in7Days = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    const in30Days = new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10);

    const [vendors, bills] = await Promise.all([
      prisma.vendor.findMany({
        include: {
          purchaseBills: {
            where: { status: { notIn: ["DRAFT", "CANCELLED"] } },
            select: {
              billTotal: true,
              paidAmount: true,
              outstandingAmount: true,
              dueDate: true,
              status: true,
            },
          },
          payments: {
            select: { amount: true, unallocatedAmount: true },
          },
        },
        orderBy: { name: "asc" },
      }),
      prisma.purchaseBill.findMany({
        where: {
          status: { in: ["POSTED", "PARTIALLY_PAID"] },
          outstandingAmount: { gt: 0 },
        },
        include: {
          vendor: { select: { id: true, name: true, phone: true } },
        },
        orderBy: [{ dueDate: "asc" }, { invoiceDate: "asc" }],
      }),
    ]);

    const vendorOutstanding = vendors.map((v) => {
      const totalBilled = v.purchaseBills.reduce((s, b) => s + Number(b.billTotal), 0);
      const totalPaid = v.payments.reduce((s, p) => s + Number(p.amount), 0);
      const outstanding = v.purchaseBills.reduce(
        (s, b) => s + Number(b.outstandingAmount),
        0
      );
      const overdueAmount = v.purchaseBills
        .filter((b) => b.dueDate && b.dueDate < today && Number(b.outstandingAmount) > 0)
        .reduce((s, b) => s + Number(b.outstandingAmount), 0);
      const unallocatedAdvance = v.payments.reduce(
        (s, p) => s + Number(p.unallocatedAmount),
        0
      );

      return {
        id: v.id,
        name: v.name,
        totalBilled,
        totalPaid,
        outstanding,
        overdueAmount,
        unallocatedAdvance,
      };
    });

    const billsDue = bills.map((b) => {
      const isOverdue = Boolean(b.dueDate && b.dueDate < today);
      const dueIn7Days = Boolean(b.dueDate && b.dueDate >= today && b.dueDate <= in7Days);
      const dueIn30Days = Boolean(b.dueDate && b.dueDate >= today && b.dueDate <= in30Days);
      const displayStatus = isOverdue
        ? "OVERDUE"
        : b.status === "PARTIALLY_PAID"
          ? "PARTIALLY_PAID"
          : "UNPAID";

      return {
        id: b.id,
        vendorId: b.vendorId,
        vendorName: b.vendor.name,
        supplierInvoiceNumber: b.supplierInvoiceNumber,
        invoiceDate: b.invoiceDate,
        dueDate: b.dueDate,
        billTotal: Number(b.billTotal),
        paidAmount: Number(b.paidAmount),
        outstandingAmount: Number(b.outstandingAmount),
        status: displayStatus,
        isOverdue,
        dueIn7Days,
        dueIn30Days,
      };
    });

    const summary = {
      totalOutstandingPayable: billsDue.reduce((s, b) => s + b.outstandingAmount, 0),
      overduePayable: billsDue
        .filter((b) => b.isOverdue)
        .reduce((s, b) => s + b.outstandingAmount, 0),
      dueNext7Days: billsDue
        .filter((b) => b.dueIn7Days)
        .reduce((s, b) => s + b.outstandingAmount, 0),
      dueNext30Days: billsDue
        .filter((b) => b.dueIn30Days)
        .reduce((s, b) => s + b.outstandingAmount, 0),
      totalUnallocatedAdvances: vendorOutstanding.reduce(
        (s, v) => s + v.unallocatedAdvance,
        0
      ),
    };

    return SuccessResponse({
      data: {
        summary,
        vendorOutstanding,
        billsDue,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
