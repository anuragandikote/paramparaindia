import { NextRequest } from "next/server";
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
    const categoryId = searchParams.get("categoryId") || undefined;
    const type = searchParams.get("type") || undefined;

    const items = await prisma.inventoryItem.findMany({
      where: {
        isActive: true,
        ...(categoryId ? { categoryId } : {}),
        ...(type ? { type: type as never } : {}),
      },
      include: {
        category: { select: { id: true, name: true } },
        preferredVendor: { select: { id: true, name: true } },
        balance: true,
        stockMovements: {
          select: {
            movementType: true,
            quantityDelta: true,
          },
        },
      },
      orderBy: [{ type: "asc" }, { name: "asc" }],
    });

    const register = items.map((item) => {
      let openingStock = 0;
      let stockReceived = 0;
      let stockConsumed = 0;
      let stockAdjusted = 0;

      for (const m of item.stockMovements) {
        const delta = Number(m.quantityDelta);
        switch (m.movementType) {
          case "OPENING_STOCK":
            openingStock += delta;
            break;
          case "PURCHASE_RECEIPT":
          case "ASSEMBLY_OUTPUT":
          case "SALE_REVERSAL":
            stockReceived += delta;
            break;
          case "ASSEMBLY_CONSUME":
          case "SALE_DEDUCTION":
            stockConsumed += Math.abs(delta);
            break;
          default:
            stockAdjusted += delta;
            break;
        }
      }

      const currentQuantity = Number(item.balance?.quantityOnHand || 0);
      const avgUnitCost = Number(item.balance?.avgUnitCost || 0);
      const totalValuation = Number(item.balance?.totalValue || 0);
      const isLowStock = currentQuantity <= item.reorderLevel;

      return {
        id: item.id,
        sku: item.sku,
        name: item.name,
        type: item.type,
        unit: item.unit,
        categoryId: item.categoryId,
        categoryName: item.category?.name || "Uncategorized",
        compatibleModels: item.compatibleModels,
        linkedModel: item.linkedModel,
        voltage: item.voltage,
        wattage: item.wattage,
        preferredVendorName: item.preferredVendor?.name || null,
        openingStock,
        stockReceived,
        stockConsumed,
        stockAdjusted,
        currentQuantity,
        avgUnitCost,
        totalValuation,
        reorderLevel: item.reorderLevel,
        isLowStock,
      };
    });

    const valuationByCategoryMap = new Map<
      string,
      { category: string; itemCount: number; totalUnits: number; totalValuation: number }
    >();

    for (const row of register) {
      const existing = valuationByCategoryMap.get(row.categoryName) || {
        category: row.categoryName,
        itemCount: 0,
        totalUnits: 0,
        totalValuation: 0,
      };
      existing.itemCount += 1;
      existing.totalUnits += row.currentQuantity;
      existing.totalValuation += row.totalValuation;
      valuationByCategoryMap.set(row.categoryName, existing);
    }

    return SuccessResponse({
      data: {
        register,
        summary: {
          totalItems: register.length,
          lowStockCount: register.filter((r) => r.isLowStock).length,
          totalValuation: register.reduce((s, r) => s + r.totalValuation, 0),
          finishedGoodsValuation: register
            .filter((r) => r.type === "FINISHED_GOOD")
            .reduce((s, r) => s + r.totalValuation, 0),
          componentsValuation: register
            .filter((r) => r.type !== "FINISHED_GOOD")
            .reduce((s, r) => s + r.totalValuation, 0),
          valuationByCategory: Array.from(valuationByCategoryMap.values()),
        },
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
