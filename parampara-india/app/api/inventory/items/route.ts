import { NextRequest } from "next/server";
import { z } from "zod";
import { InventoryItemType } from "@prisma/client";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";

const itemSchema = z.object({
  sku: z.string().trim().min(1, "SKU is required"),
  name: z.string().trim().min(1, "Name is required"),
  description: z.string().trim().optional().nullable(),
  categoryId: z.string().optional().nullable(),
  type: z.nativeEnum(InventoryItemType).default(InventoryItemType.RAW_MATERIAL),
  unit: z.string().trim().default("pcs"),
  linkedModel: z.string().trim().optional().nullable(),
  compatibleModels: z.array(z.string().trim()).default([]),
  voltage: z.string().trim().optional().nullable(),
  wattage: z.string().trim().optional().nullable(),
  reorderLevel: z.number().int().min(0).default(0),
  preferredVendorId: z.string().optional().nullable(),
  defaultSellingPrice: z.number().min(0).optional().nullable(),
});

export async function GET(request: NextRequest) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const type = searchParams.get("type") as InventoryItemType | null;
    const categoryId = searchParams.get("categoryId") || undefined;
    const search = searchParams.get("search")?.trim();

    const where = {
      isActive: true,
      ...(type ? { type } : {}),
      ...(categoryId ? { categoryId } : {}),
      ...(search
        ? {
            OR: [
              { sku: { contains: search, mode: "insensitive" as const } },
              { name: { contains: search, mode: "insensitive" as const } },
              { linkedModel: { contains: search, mode: "insensitive" as const } },
            ],
          }
        : {}),
    };

    const items = await prisma.inventoryItem.findMany({
      where,
      include: {
        category: { select: { id: true, name: true, slug: true } },
        preferredVendor: { select: { id: true, name: true } },
        balance: true,
        bomParents: {
          where: { isActive: true },
          include: {
            componentItem: {
              select: { id: true, sku: true, name: true, unit: true, balance: true },
            },
          },
        },
      },
      orderBy: [{ type: "asc" }, { name: "asc" }],
    });

    return SuccessResponse({ data: items });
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
    const parsed = itemSchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid inventory item payload",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const d = parsed.data;
    const item = await prisma.inventoryItem.create({
      data: {
        sku: d.sku.toUpperCase(),
        name: d.name,
        description: d.description || null,
        categoryId: d.categoryId || null,
        type: d.type,
        unit: d.unit || "pcs",
        linkedModel: d.linkedModel ? d.linkedModel.toUpperCase() : null,
        compatibleModels: d.compatibleModels.map((m) => m.toUpperCase()).filter(Boolean),
        voltage: d.voltage || null,
        wattage: d.wattage || null,
        reorderLevel: d.reorderLevel,
        preferredVendorId: d.preferredVendorId || null,
        defaultSellingPrice: d.defaultSellingPrice ?? null,
        balance: {
          create: {
            quantityOnHand: 0,
            avgUnitCost: 0,
            totalValue: 0,
          },
        },
      },
      include: {
        category: { select: { id: true, name: true, slug: true } },
        preferredVendor: { select: { id: true, name: true } },
        balance: true,
      },
    });

    return SuccessResponse({ data: item, status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
