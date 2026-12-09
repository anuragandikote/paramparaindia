import { NextRequest } from "next/server";
import { z } from "zod";
import { InventoryItemType } from "@prisma/client";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";

const bomLineSchema = z.object({
  componentItemId: z.string().min(1),
  quantityRequired: z.number().positive(),
  wastagePercent: z.number().min(0).max(100).default(0),
  isOptional: z.boolean().default(false),
  effectiveDate: z.string().optional(),
  notes: z.string().optional().nullable(),
});

const patchItemSchema = z.object({
  name: z.string().trim().min(1).optional(),
  description: z.string().trim().optional().nullable(),
  type: z.nativeEnum(InventoryItemType).optional(),
  unit: z.string().trim().optional(),
  linkedModel: z.string().trim().optional().nullable(),
  reorderLevel: z.number().int().min(0).optional(),
  defaultSellingPrice: z.number().min(0).optional().nullable(),
  bomLines: z.array(bomLineSchema).optional(),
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
    const parsed = patchItemSchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid item update payload",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const d = parsed.data;
    const updated = await prisma.$transaction(async (tx) => {
      if (d.bomLines !== undefined) {
        const latestBom = await tx.bomLine.findFirst({
          where: { parentItemId: id },
          orderBy: { version: "desc" },
          select: { version: true },
        });
        const nextVersion = (latestBom?.version || 0) + 1;

        await tx.bomLine.updateMany({
          where: { parentItemId: id, isActive: true },
          data: { isActive: false },
        });

        if (d.bomLines.length > 0) {
          await tx.bomLine.createMany({
            data: d.bomLines
              .filter((b) => b.componentItemId !== id)
              .map((b) => ({
                parentItemId: id,
                componentItemId: b.componentItemId,
                quantityRequired: b.quantityRequired,
                wastagePercent: b.wastagePercent,
                isOptional: b.isOptional ?? false,
                version: nextVersion,
                effectiveDate: b.effectiveDate ? new Date(b.effectiveDate) : new Date(),
                isActive: true,
                notes: b.notes || null,
              })),
          });
        }
      }

      return tx.inventoryItem.update({
        where: { id },
        data: {
          ...(d.name !== undefined && { name: d.name }),
          ...(d.description !== undefined && { description: d.description || null }),
          ...(d.type !== undefined && { type: d.type }),
          ...(d.unit !== undefined && { unit: d.unit }),
          ...(d.linkedModel !== undefined && {
            linkedModel: d.linkedModel ? d.linkedModel.toUpperCase() : null,
          }),
          ...(d.reorderLevel !== undefined && { reorderLevel: d.reorderLevel }),
          ...(d.defaultSellingPrice !== undefined && {
            defaultSellingPrice: d.defaultSellingPrice,
          }),
        },
        include: {
          balance: true,
          bomParents: {
            include: {
              componentItem: {
                select: { id: true, sku: true, name: true, unit: true, balance: true },
              },
            },
          },
        },
      });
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
    const movCount = await prisma.stockMovement.count({ where: { itemId: id } });
    if (movCount > 0) {
      const deactivated = await prisma.inventoryItem.update({
        where: { id },
        data: { isActive: false },
      });
      return SuccessResponse({ data: { deactivated: true, item: deactivated } });
    }

    await prisma.inventoryItem.delete({ where: { id } });
    return SuccessResponse({ data: { deleted: true } });
  } catch (error) {
    return handleApiError(error);
  }
}
