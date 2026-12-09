import { NextRequest } from "next/server";
import { requireCrmSession } from "@/lib/auth";
import { ErrorResponse, SuccessResponse } from "@/lib/api-response";
import { handleApiError } from "@/lib/error-handler";
import { getProfitabilityReport } from "@/lib/analytics/profitability";

export async function GET(request: NextRequest) {
  try {
    const session = await requireCrmSession();
    if (!session) {
      return ErrorResponse({ message: "Unauthorized", status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const startDate = searchParams.get("startDate") || undefined;
    const endDate = searchParams.get("endDate") || undefined;

    const report = await getProfitabilityReport({ startDate, endDate });
    return SuccessResponse({ data: report });
  } catch (error) {
    return handleApiError(error);
  }
}
