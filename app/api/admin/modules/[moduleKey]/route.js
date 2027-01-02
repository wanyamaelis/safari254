import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import {
  getAdminModule,
  moduleApiErrorResponse,
  updateModule,
} from "@/lib/admin/modules";
import { validateModuleUpdate } from "@/lib/admin/modulesValidation";

async function readJsonBody(req) {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export async function GET(req, { params }) {
  const guard = await requireAdminApi();
  if (guard.response) return guard.response;

  try {
    const moduleData = await getAdminModule(params.moduleKey);
    return NextResponse.json({ success: true, module: moduleData });
  } catch (error) {
    return moduleApiErrorResponse(error);
  }
}

export async function PATCH(req, { params }) {
  const guard = await requireAdminApi();
  if (guard.response) return guard.response;

  const payload = await readJsonBody(req);
  const validation = validateModuleUpdate(payload);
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
    const moduleData = await updateModule(params.moduleKey, validation.data);
    return NextResponse.json({ success: true, module: moduleData });
  } catch (error) {
    return moduleApiErrorResponse(error);
  }
}
