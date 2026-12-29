import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";
import {
  createHomepageItem,
  homepageApiErrorResponse,
  listHomepageItems,
  reorderHomepageItems,
} from "@/lib/admin/homepage";
import {
  validateHomepagePayload,
  validateReorderPayload,
} from "@/lib/admin/homepageValidation";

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
    const items = await listHomepageItems(params.collection);
    return NextResponse.json({ success: true, items });
  } catch (error) {
    return homepageApiErrorResponse(error);
  }
}

export async function POST(req, { params }) {
  const guard = await requireAdminApi();
  if (guard.response) return guard.response;

  const payload = await readJsonBody(req);
  const validation = validateHomepagePayload(params.collection, payload);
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
    const item = await createHomepageItem(params.collection, validation.data);
    return NextResponse.json({ success: true, item }, { status: 201 });
  } catch (error) {
    return homepageApiErrorResponse(error);
  }
}

export async function PUT(req, { params }) {
  const guard = await requireAdminApi();
  if (guard.response) return guard.response;

  const payload = await readJsonBody(req);
  const validation = validateReorderPayload(payload);
  if (!validation.success) {
    return NextResponse.json(
      { success: false, message: validation.message },
      { status: validation.status || 400 },
    );
  }

  try {
    const items = await reorderHomepageItems(params.collection, validation.ids);
    return NextResponse.json({ success: true, items });
  } catch (error) {
    return homepageApiErrorResponse(error);
  }
}
