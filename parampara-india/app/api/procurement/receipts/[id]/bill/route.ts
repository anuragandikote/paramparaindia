import { NextRequest } from "next/server";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin, INVOICES_BUCKET, PROCUREMENT_PREFIX } from "@/lib/supabase/admin";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";

const MAX_FILE_BYTES = 10 * 1024 * 1024; // 10 MB
const SIGNED_URL_EXPIRY_SECONDS = 300;
const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
]);

function sanitizeFilename(name: string) {
  return name.replace(/[^a-zA-Z0-9_-]/g, "_");
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { id } = await params;
    const receipt = await prisma.goodsReceipt.findUnique({
      where: { id },
      select: { id: true, grnNumber: true },
    });

    if (!receipt) {
      return ErrorResponse({ message: "Goods receipt not found", status: 404 });
    }

    const formData = await request.formData();
    const file = formData.get("file");

    if (!file || !(file instanceof Blob)) {
      return ErrorResponse({ message: "Bill file is required", status: 400 });
    }

    if (file.type && !ALLOWED_MIME_TYPES.has(file.type)) {
      return ErrorResponse({
        message: "Only PDF, JPEG, PNG, or WebP files are allowed",
        status: 400,
      });
    }

    if (file.size > MAX_FILE_BYTES) {
      return ErrorResponse({
        message: "File exceeds maximum 10 MB limit",
        status: 413,
      });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext =
      file.type === "image/png"
        ? "png"
        : file.type === "image/jpeg"
          ? "jpg"
          : file.type === "image/webp"
            ? "webp"
            : "pdf";

    const storagePath = `${PROCUREMENT_PREFIX}/grn/${receipt.id}/${sanitizeFilename(receipt.grnNumber)}.${ext}`;
    const supabaseAdmin = getSupabaseAdmin();
    const { error: uploadError } = await supabaseAdmin.storage
      .from(INVOICES_BUCKET)
      .upload(storagePath, buffer, {
        contentType: file.type || "application/pdf",
        upsert: true,
      });

    if (uploadError) {
      return ErrorResponse({
        message: `Failed to upload vendor bill: ${uploadError.message}`,
        status: 502,
      });
    }

    const updated = await prisma.goodsReceipt.update({
      where: { id: receipt.id },
      data: { vendorBillPath: storagePath },
      select: { id: true, grnNumber: true, vendorBillPath: true },
    });

    return SuccessResponse({ data: updated });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { id } = await params;
    const receipt = await prisma.goodsReceipt.findUnique({
      where: { id },
      select: { id: true, grnNumber: true, vendorBillPath: true },
    });

    if (!receipt || !receipt.vendorBillPath) {
      return ErrorResponse({ message: "Vendor bill not found", status: 404 });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data, error } = await supabaseAdmin.storage
      .from(INVOICES_BUCKET)
      .createSignedUrl(receipt.vendorBillPath, SIGNED_URL_EXPIRY_SECONDS);

    if (error || !data?.signedUrl) {
      return ErrorResponse({
        message: error?.message || "Stored vendor bill is missing",
        status: 404,
      });
    }

    return SuccessResponse({
      data: { signedUrl: data.signedUrl, expiresIn: SIGNED_URL_EXPIRY_SECONDS },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
