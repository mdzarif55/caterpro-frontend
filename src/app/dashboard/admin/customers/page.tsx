"use client";

import { Search } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge, Skeleton } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import type { UserProfile, UserRole } from "@/types";

export default function AdminCustomersPage() {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  const loadUsers = () => {
    setLoading(true);
    const q = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
    apiRequest<UserProfile[]>(`/users/admin/customers${q}`, { auth: true })
      .then((res) => setUsers(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const changeRole = async (id: string, role: UserRole) => {
    try {
      await apiRequest(`/users/admin/${id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ role }),
      });
      toast.success(`Role updated to ${role}`);
      loadUsers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not change role");
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#102b24]">Customer Management</h1>
        <p className="mt-1 text-sm text-[#777d77]">
          Search accounts and manage authorized role promotions.
        </p>
      </div>

      <div className="flex gap-2 max-w-md">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#777d77]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadUsers()}
            placeholder="Search by name or email..."
            className="pl-9"
          />
        </div>
        <Button variant="secondary" onClick={loadUsers}>Search</Button>
      </div>

      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#eae8e1] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#faf8f3] border-b border-[#eae8e1]">
                <tr className="text-xs uppercase tracking-wider text-[#777d77]">
                  <th className="px-5 py-3.5 font-medium">Name</th>
                  <th className="px-5 py-3.5 font-medium">Email</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium">Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eae8e1]">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="px-5 py-4 font-medium text-[#252a27]">{u.name}</td>
                    <td className="px-5 py-4 text-xs text-[#777d77]">{u.email}</td>
                    <td className="px-5 py-4">
                      <Badge className="bg-emerald-50 text-emerald-800 border-emerald-200">
                        {u.accountStatus}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 w-44">
                      <Select
                        value={u.role}
                        onChange={(e) => changeRole(u.id, e.target.value as UserRole)}
                      >
                        <option value="customer">Customer</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Admin</option>
                      </Select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
