import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function CustomerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShell allowedRoles={["customer"]} roleLabel="Customer Portal">
      {children}
    </DashboardShell>
  );
}
