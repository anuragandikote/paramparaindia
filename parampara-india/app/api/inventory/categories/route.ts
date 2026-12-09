import { NextRequest } from "next/server";
import { z } from "zod";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";

const DEFAULT_CATEGORIES = [
  { name: "Cast iron buckets", slug: "cast-iron-buckets", description: "Model-specific cast iron combustion buckets" },
  { name: "Blowers", slug: "blowers", description: "12V and AC/high-wattage forced-air blowers" },
  { name: "Blower bodies", slug: "blower-bodies", description: "Blower housings and bodies" },
  { name: "Power adapters", slug: "power-adapters", description: "12V and compatible power adapters" },
  { name: "Regulators", slug: "regulators", description: "Airflow and speed regulators" },
  { name: "Other components", slug: "other-components", description: "Fasteners, gaskets, wiring, and miscellaneous parts" },
  { name: "Finished stoves", slug: "finished-stoves", description: "Assembled Parampara wood gasifier stoves" },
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

    let categories = await prisma.inventoryCategory.findMany({
      where: { isActive: true },
      orderBy: { name: "asc" },
    });

    if (categories.length === 0) {
      await prisma.inventoryCategory.createMany({
        data: DEFAULT_CATEGORIES,
        skipDuplicates: true,
      });
      categories = await prisma.inventoryCategory.findMany({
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

    const category = await prisma.inventoryCategory.create({
      data: {
        name: parsed.data.name,
        slug: toSlug(parsed.data.name),
        description: parsed.data.description || null,
      },
    });

    return SuccessResponse({ data: category, status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}
