import { NextRequest } from "next/server";
import { StockMovementType } from "@prisma/client";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";

export async function GET(request: NextRequest) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const itemId = searchParams.get("itemId") || undefined;
    const movementType = searchParams.get("movementType") as StockMovementType | null;
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const limit = Math.min(200, Math.max(1, parseInt(searchParams.get("limit") || "100", 10)));

    const where = {
      ...(itemId ? { itemId } : {}),
      ...(movementType ? { movementType } : {}),
      ...(startDate || endDate
        ? {
            createdAt: {
              ...(startDate ? { gte: new Date(`${startDate}T00:00:00.000Z`) } : {}),
              ...(endDate ? { lte: new Date(`${endDate}T23:59:59.999Z`) } : {}),
            },
          }
        : {}),
    };

    const movements = await prisma.stockMovement.findMany({
      where,
      include: {
        item: {
          select: {
            sku: true,
            name: true,
            unit: true,
            type: true,
            category: { select: { name: true } },
          },
        },
        createdBy: { select: { name: true, email: true } },
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    return SuccessResponse({ data: movements });
  } catch (error) {
    return handleApiError(error);
  }
}
