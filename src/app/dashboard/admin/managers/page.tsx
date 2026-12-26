"use client";

import { Pencil, Plus, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge, Skeleton } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import type { AccountStatus, UserProfile } from "@/types";

export default function AdminManagersPage() {
  const [managers, setManagers] = useState<UserProfile[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [showAdd, setShowAdd] = useState(false);

  // Add manager form state
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [phone, setPhone] = useState("");
  const [creating, setCreating] = useState(false);

  // Edit manager modal state
  const [editing, setEditing] = useState<UserProfile | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPassword, setEditPassword] = useState("");
  const [editBusinessName, setEditBusinessName] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editAddress, setEditAddress] = useState("");
  const [editStatus, setEditStatus] = useState<AccountStatus>("active");
  const [savingEdit, setSavingEdit] = useState(false);

  const loadManagers = () => {
    setLoading(true);
    const q = search.trim() ? `?search=${encodeURIComponent(search.trim())}` : "";
    apiRequest<UserProfile[]>(`/users/admin/managers${q}`, { auth: true })
      .then((res) => setManagers(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadManagers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreating(true);
    try {
      const response = await fetch("/api/admin/create-manager", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, businessName, phone }),
      });
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.error?.message || "Could not add manager");
      }

      toast.success(
        result.data?.mode === "promoted"
          ? "Existing user promoted to Catering Manager!"
          : "Catering Manager account created with password!"
      );
      setShowAdd(false);
      setName("");
      setEmail("");
      setPassword("");
      setBusinessName("");
      setPhone("");
      loadManagers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not add manager");
    } finally {
      setCreating(false);
    }
  };

  const openEdit = (m: UserProfile) => {
    setEditing(m);
    setEditName(m.name || "");
    setEditEmail(m.email || "");
    setEditPassword("");
    setEditBusinessName(m.businessName || "");
    setEditPhone(m.phone || "");
    setEditAddress(m.businessAddress || "");
    setEditStatus(m.accountStatus || "active");
  };

  const handleEditSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    setSavingEdit(true);
    try {
      const response = await fetch("/api/admin/update-manager", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: editing.id,
          name: editName,
          email: editEmail,
          password: editPassword,
          businessName: editBusinessName,
          phone: editPhone,
          businessAddress: editAddress,
          accountStatus: editStatus,
        }),
      });
      const result = await response.json();
      if (!response.ok || !result?.success) {
        throw new Error(result?.error?.message || "Could not update manager");
      }

      toast.success(
        result.data?.passwordUpdated
          ? "Manager profile & password updated!"
          : "Manager profile updated!"
      );
      setEditing(null);
      loadManagers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    } finally {
      setSavingEdit(false);
    }
  };

  const toggleStatus = async (m: UserProfile) => {
    const next = m.accountStatus === "active" ? "inactive" : "active";
    try {
      await apiRequest(`/users/admin/${m.id}`, {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({ accountStatus: next }),
      });
      toast.success(`Manager marked ${next}`);
      loadManagers();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Update failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl text-[#102b24]">Manager Management</h1>
          <p className="mt-1 text-sm text-[#777d77]">
            Create, edit (including password resets), and manage catering partner access.
          </p>
        </div>
        <Button onClick={() => setShowAdd((v) => !v)}>
          <Plus className="h-4 w-4" />
          Authorize Manager
        </Button>
      </div>

      {/* Add Manager Form */}
      {showAdd && (
        <form
          onSubmit={handleAdd}
          className="rounded-2xl border border-[#c6a46c]/50 bg-white p-6 grid grid-cols-1 gap-4 md:grid-cols-2"
        >
          <div className="space-y-1.5">
            <Label>Manager Name</Label>
            <Input required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Email</Label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="manager@example.com"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Password (min 8 chars for new account)</Label>
            <Input
              type="password"
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Leave blank only if promoting existing user"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Business Name</Label>
            <Input required value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Phone</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div className="md:col-span-2 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setShowAdd(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={creating}>
              {creating ? "Saving..." : "Create / Authorize Manager"}
            </Button>
          </div>
        </form>
      )}

      {/* Search */}
      <div className="flex gap-2 max-w-md">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-[#777d77]" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && loadManagers()}
            placeholder="Search managers..."
            className="pl-9"
          />
        </div>
        <Button variant="secondary" onClick={loadManagers}>
          Search
        </Button>
      </div>

      {/* Table */}
      {loading ? (
        <Skeleton className="h-64 w-full" />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-[#eae8e1] bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-[#faf8f3] border-b border-[#eae8e1]">
                <tr className="text-xs uppercase tracking-wider text-[#777d77]">
                  <th className="px-5 py-3.5 font-medium">Manager</th>
                  <th className="px-5 py-3.5 font-medium">Business</th>
                  <th className="px-5 py-3.5 font-medium">Packages</th>
                  <th className="px-5 py-3.5 font-medium">Bookings</th>
                  <th className="px-5 py-3.5 font-medium">Status</th>
                  <th className="px-5 py-3.5 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eae8e1]">
                {managers.map((m) => (
                  <tr key={m.id}>
                    <td className="px-5 py-4">
                      <p className="font-medium text-[#252a27]">{m.name}</p>
                      <p className="text-xs text-[#777d77]">{m.email}</p>
                    </td>
                    <td className="px-5 py-4 text-xs">{m.businessName || "—"}</td>
                    <td className="px-5 py-4 text-xs">{m.packageCount ?? 0}</td>
                    <td className="px-5 py-4 text-xs">{m.bookingCount ?? 0}</td>
                    <td className="px-5 py-4">
                      <Badge
                        className={
                          m.accountStatus === "active"
                            ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                            : "bg-rose-50 text-rose-700 border-rose-200"
                        }
                      >
                        {m.accountStatus}
                      </Badge>
                    </td>
                    <td className="px-5 py-4 text-right space-x-2 whitespace-nowrap">
                      <Button size="sm" variant="secondary" onClick={() => openEdit(m)}>
                        <Pencil className="h-3.5 w-3.5" />
                        Edit
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => toggleStatus(m)}>
                        {m.accountStatus === "active" ? "Deactivate" : "Activate"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Edit Manager Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleEditSave}
            className="w-full max-w-xl rounded-2xl border border-[#eae8e1] bg-white p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-[#eae8e1] pb-4">
              <div>
                <h2 className="font-display text-2xl text-[#102b24]">Edit Manager</h2>
                <p className="text-xs text-[#777d77]">
                  Update account details or set a new password.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 text-[#777d77] hover:bg-[#faf8f3] cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label>Full Name</Label>
                <Input
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Email Address</Label>
                <Input
                  type="email"
                  required
                  value={editEmail}
                  onChange={(e) => setEditEmail(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Business Name</Label>
                <Input
                  required
                  value={editBusinessName}
                  onChange={(e) => setEditBusinessName(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Phone</Label>
                <Input
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <Label>Business Address</Label>
                <Input
                  value={editAddress}
                  onChange={(e) => setEditAddress(e.target.value)}
                />
              </div>
              <div className="space-y-1.5">
                <Label>Account Status</Label>
                <Select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as AccountStatus)}
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="suspended">Suspended</option>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label>New Password (Optional)</Label>
                <Input
                  type="password"
                  minLength={8}
                  value={editPassword}
                  onChange={(e) => setEditPassword(e.target.value)}
                  placeholder="Leave blank to keep current"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#eae8e1] pt-4">
              <Button
                type="button"
                variant="secondary"
                onClick={() => setEditing(null)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={savingEdit}>
                {savingEdit ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
