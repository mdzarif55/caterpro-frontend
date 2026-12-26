import { DashboardShell } from "@/components/dashboard/dashboard-shell";

export default function ManagerDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <DashboardShell allowedRoles={["manager"]} roleLabel="Catering Partner">
      {children}
    </DashboardShell>
  );
}
