export async function adminRequest(url, options = {}) {
  let response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(options.headers || {}),
      },
      cache: "no-store",
    });
  } catch {
    throw new Error("Network error. Check your connection and try again.");
  }

  let payload = null;
  try {
    payload = await response.json();
  } catch {
    payload = null;
  }

  if (!response.ok || !payload?.success) {
    const error = new Error(
      payload?.message || "The request could not be completed.",
    );
    error.errors = payload?.errors || {};
    error.status = response.status;
    throw error;
  }

  return payload;
}
