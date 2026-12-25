const ROLE_LABELS: Record<string, string> = {
  USER: "Patient",
  OPERATOR: "Operator",
  ADMIN: "Administrator",
};

export function getUserInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return "?";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getRoleLabel(role: string | null | undefined): string | null {
  if (!role) {
    return null;
  }

  const normalized = role.toUpperCase();
  return ROLE_LABELS[normalized] ?? role;
}

/**
 * The backend middleware rejects non-ACTIVE accounts. Session users created
 * before the role/status fields existed may not include `status`; treat a
 * missing status as active.
 */
export function isAccountActive(user: unknown): boolean {
  if (!user || typeof user !== "object" || !("status" in user)) {
    return true;
  }

  const status = (user as { status?: unknown }).status;

  if (typeof status !== "string" || !status.trim()) {
    return true;
  }

  return status.toUpperCase() === "ACTIVE";
}
