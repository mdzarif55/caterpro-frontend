import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShell allowedRoles={["admin"]} roleLabel="Platform Admin">
      {children}
    </DashboardShell>
  );
}
