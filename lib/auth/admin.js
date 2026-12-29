import "server-only";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { connectToDB, strToObjectId } from "@/lib/db/utilsDB";
import { User } from "@/lib/db/models";
import { isAdminIdentity } from "./adminAccess";

export async function getAdminAccess() {
  let session = null;
  try {
    session = await auth();
  } catch (error) {
    console.warn("[admin] Unable to read session:", error?.message);
    return { isAdmin: false, reason: "unauthenticated", user: null };
  }

  const userId = session?.user?.id;
  if (!userId) {
    return { isAdmin: false, reason: "unauthenticated", user: null };
  }

  try {
    await connectToDB();
    const objectId = strToObjectId(userId);
    if (!objectId) {
      return { isAdmin: false, reason: "forbidden", user: null };
    }

    const account = await User.findById(objectId, {
      email: 1,
      firstName: 1,
      lastName: 1,
      role: 1,
    }).lean();

    if (!account) {
      return { isAdmin: false, reason: "forbidden", user: null };
    }

    const email = account.email || session.user.email || "";
    const user = {
      id: String(account._id),
      email,
      name: [account.firstName, account.lastName].filter(Boolean).join(" "),
    };

    return isAdminIdentity({ role: account.role, email })
      ? { isAdmin: true, reason: "admin", user }
      : { isAdmin: false, reason: "forbidden", user };
  } catch (error) {
    console.warn("[admin] Unable to verify admin access:", error?.message);
    return { isAdmin: false, reason: "forbidden", user: null };
  }
}

export async function requireAdminApi() {
  const access = await getAdminAccess();
  if (access.isAdmin) {
    return { access };
  }

  const unauthenticated = access.reason === "unauthenticated";
  return {
    response: NextResponse.json(
      {
        success: false,
        message: unauthenticated ? "Sign in required." : "Admin access required.",
      },
      { status: unauthenticated ? 401 : 403 },
    ),
  };
}
