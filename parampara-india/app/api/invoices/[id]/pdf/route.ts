import { NextRequest } from "next/server";
import { requireCrmSession } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getSupabaseAdmin, INVOICES_BUCKET } from "@/lib/supabase/admin";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";

const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB
const SIGNED_URL_EXPIRY_SECONDS = 300; // 5 minutes
const VALID_ID_REGEX = /^[a-zA-Z0-9_-]{4,64}$/;

function sanitizeFilename(name: string) {
  return name.replace(/[^a-zA-Z0-9_-]/g, "_");
}

function hasPdfMagicHeader(buffer: Buffer): boolean {
  if (buffer.length < 5) return false;
  return buffer.subarray(0, 5).toString("ascii") === "%PDF-";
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
    if (!VALID_ID_REGEX.test(id)) {
      return ErrorResponse({ message: "Invalid invoice ID", status: 400 });
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      select: { id: true, invoiceNumber: true },
    });

    if (!invoice) {
      return ErrorResponse({ message: "Invoice not found", status: 404 });
    }

    const contentType = request.headers.get("content-type") || "";
    let pdfBuffer: Buffer;

    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");

      if (!file || !(file instanceof Blob)) {
        return ErrorResponse({ message: "PDF file is required", status: 400 });
      }

      if (file.type && file.type !== "application/pdf") {
        return ErrorResponse({
          message: "Only application/pdf files are allowed",
          status: 400,
        });
      }

      if (file.size > MAX_PDF_BYTES) {
        return ErrorResponse({
          message: "PDF exceeds maximum 10 MB upload limit",
          status: 413,
        });
      }

      pdfBuffer = Buffer.from(await file.arrayBuffer());
    } else if (contentType.includes("application/pdf")) {
      const arr = await request.arrayBuffer();
      if (arr.byteLength > MAX_PDF_BYTES) {
        return ErrorResponse({
          message: "PDF exceeds maximum 10 MB upload limit",
          status: 413,
        });
      }
      pdfBuffer = Buffer.from(arr);
    } else {
      return ErrorResponse({
        message: "Unsupported content type. Send multipart/form-data or application/pdf.",
        status: 400,
      });
    }

    if (!hasPdfMagicHeader(pdfBuffer)) {
      return ErrorResponse({
        message: "Invalid PDF content",
        status: 400,
      });
    }

    const safeNumber = sanitizeFilename(invoice.invoiceNumber);
    const storagePath = `${invoice.id}/${safeNumber}.pdf`;

    const supabaseAdmin = getSupabaseAdmin();
    const { error: uploadError } = await supabaseAdmin.storage
      .from(INVOICES_BUCKET)
      .upload(storagePath, pdfBuffer, {
        contentType: "application/pdf",
        upsert: true,
      });

    if (uploadError) {
      return ErrorResponse({
        message: `Failed to upload PDF to storage: ${uploadError.message}`,
        status: 502,
      });
    }

    const updated = await prisma.invoice.update({
      where: { id: invoice.id },
      data: {
        pdfPath: storagePath,
        pdfUploadedAt: new Date(),
      },
      select: {
        id: true,
        invoiceNumber: true,
        pdfPath: true,
        pdfUploadedAt: true,
      },
    });

    return SuccessResponse({ data: updated, status: 200 });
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
    if (!VALID_ID_REGEX.test(id)) {
      return ErrorResponse({ message: "Invalid invoice ID", status: 400 });
    }

    const invoice = await prisma.invoice.findUnique({
      where: { id },
      select: { id: true, invoiceNumber: true, pdfPath: true },
    });

    if (!invoice) {
      return ErrorResponse({ message: "Invoice not found", status: 404 });
    }

    if (!invoice.pdfPath) {
      return ErrorResponse({
        message: "No stored PDF found for this invoice",
        status: 404,
      });
    }

    const supabaseAdmin = getSupabaseAdmin();
    const { data, error } = await supabaseAdmin.storage
      .from(INVOICES_BUCKET)
      .createSignedUrl(invoice.pdfPath, SIGNED_URL_EXPIRY_SECONDS, {
        download: `${sanitizeFilename(invoice.invoiceNumber)}.pdf`,
      });

    if (error || !data?.signedUrl) {
      return ErrorResponse({
        message: error?.message || "Stored PDF file is missing in storage",
        status: 404,
      });
    }

    return SuccessResponse({
      data: {
        signedUrl: data.signedUrl,
        expiresIn: SIGNED_URL_EXPIRY_SECONDS,
        invoiceNumber: invoice.invoiceNumber,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
