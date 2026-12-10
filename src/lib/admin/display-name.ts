/** "George Albert" → "George A." */
export function shortAdminName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "Admin";
  if (parts.length === 1) return parts[0];
  const initial = parts[parts.length - 1][0]?.toUpperCase() ?? "";
  return initial ? `${parts[0]} ${initial}.` : parts[0];
}

export function nameFromEmail(email: string) {
  const local = email.split("@")[0] ?? "Admin";
  const cleaned = local.replace(/[._-]+/g, " ").trim();
  if (!cleaned) return "Admin";
  return cleaned
    .split(/\s+/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}
