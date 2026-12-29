import type { Metadata } from "next";

import { AdminShell } from "@/components/admin/admin-shell";
import { RoleGate } from "@/components/auth/role-gate";

export const metadata: Metadata = {
  title: "Admin Dashboard",
  description: "Manage PatientCare users, doctor verification, and departments.",
};

export default function AdminLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <RoleGate
      allowedRole="ADMIN"
      loadingLabel="Checking admin dashboard access..."
    >
      <AdminShell>{children}</AdminShell>
    </RoleGate>
  );
}
