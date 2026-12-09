import { NextRequest } from "next/server";
import { z } from "zod";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";

const DEFAULT_EXPENSE_CATEGORIES = [
  { name: "Rent", slug: "rent" },
  { name: "Salaries", slug: "salaries" },
  { name: "Labour", slug: "labour" },
  { name: "Electricity", slug: "electricity" },
  { name: "Internet", slug: "internet" },
  { name: "Transport", slug: "transport" },
  { name: "Fuel", slug: "fuel" },
  { name: "Packaging", slug: "packaging" },
  { name: "Repairs and maintenance", slug: "repairs-and-maintenance" },
  { name: "Marketing", slug: "marketing" },
  { name: "Office expenses", slug: "office-expenses" },
  { name: "Miscellaneous", slug: "miscellaneous" },
];

const categorySchema = z.object({
  name: z.string().trim().min(1, "Category name is required"),
  description: z.string().trim().optional().nullable(),
});

function toSlug(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function GET() {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    let categories = await prisma.expenseCategoryConfig.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });

    if (categories.length === 0) {
      await prisma.expenseCategoryConfig.createMany({
        data: DEFAULT_EXPENSE_CATEGORIES,
        skipDuplicates: true,
      });
      categories = await prisma.expenseCategoryConfig.findMany({
        where: { isActive: true },
        orderBy: { name: "asc" },
      });
    }

    return SuccessResponse({ data: categories });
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
    const parsed = categorySchema.safeParse(json);
    if (!parsed.success) {
      return ErrorResponse({
        message: "Invalid category payload",
        status: 400,
        errors: parsed.error.flatten().fieldErrors,
      });
    }

    const created = await prisma.expenseCategoryConfig.create({
      data: {
        name: parsed.data.name,
        slug: toSlug(parsed.data.name),
        description: parsed.data.description || null,
      },
    });

    return SuccessResponse({ data: created, status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
