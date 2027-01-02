import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import {
  moduleApiErrorResponse,
  updateSupplier,
} from "@/lib/admin/modules";
import { validateSupplierUpdate } from "@/lib/admin/modulesValidation";

async function readJsonBody(req) {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export async function PATCH(req, { params }) {
  const guard = await requireAdminApi();
  if (guard.response) return guard.response;

  const payload = await readJsonBody(req);
  const validation = validateSupplierUpdate(
    params.moduleKey,
    params.supplierKey,
    payload,
  );
  if (!validation.success) {
    return NextResponse.json(
      {
        success: false,
        message: validation.message,
        ...(validation.errors ? { errors: validation.errors } : {}),
      },
      { status: validation.status || 400 },
    );
  }

  try {
    const supplier = await updateSupplier(
      params.moduleKey,
      params.supplierKey,
      validation.data,
    );
    return NextResponse.json({ success: true, supplier });
  } catch (error) {
    return moduleApiErrorResponse(error);
  }
}
