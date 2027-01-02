import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import {
  moduleApiErrorResponse,
  testSupplierConnection,
} from "@/lib/admin/modules";

export async function POST(req, { params }) {
  const guard = await requireAdminApi();
  if (guard.response) return guard.response;

  try {
    const result = await testSupplierConnection(
      params.moduleKey,
      params.supplierKey,
    );
    return NextResponse.json({
      success: true,
      supplier: result.supplier,
      module: result.module,
    });
  } catch (error) {
    return moduleApiErrorResponse(error);
  }
}
