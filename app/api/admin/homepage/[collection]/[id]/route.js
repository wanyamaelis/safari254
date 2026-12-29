import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import {
  deleteHomepageItem,
  homepageApiErrorResponse,
  updateHomepageItem,
} from "@/lib/admin/homepage";
import { validateHomepagePayload } from "@/lib/admin/homepageValidation";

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
  const validation = validateHomepagePayload(params.collection, payload, {
    partial: true,
  });
  if (!validation.success) {
    return NextResponse.json(
      {
        success: false,
        message: validation.message,
        errors: validation.errors,
      },
      { status: validation.status || 400 },
    );
  }

  try {
    const item = await updateHomepageItem(
      params.collection,
      params.id,
      validation.data,
    );
    return NextResponse.json({ success: true, item });
  } catch (error) {
    return homepageApiErrorResponse(error);
  }
}

export async function DELETE(req, { params }) {
  const guard = await requireAdminApi();
  if (guard.response) return guard.response;

  try {
    await deleteHomepageItem(params.collection, params.id);
    return NextResponse.json({ success: true });
  } catch (error) {
    return homepageApiErrorResponse(error);
  }
}
