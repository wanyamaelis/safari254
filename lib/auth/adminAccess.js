export function getAdminEmails(value = process.env.ADMIN_EMAILS) {
  return String(value || "")
    .split(",")
    .map((email) => email.trim().toLowerCase())
    .filter(Boolean);
}

export function isAdminIdentity({ role, email } = {}) {
  if (role === "admin") return true;

  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!normalizedEmail) return false;

  return getAdminEmails().includes(normalizedEmail);
}
