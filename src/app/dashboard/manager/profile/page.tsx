"use client";

import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ChangePasswordCard } from "@/components/dashboard/change-password-card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import type { UserProfile } from "@/types";

export default function ManagerProfilePage() {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [businessLogo, setBusinessLogo] = useState("");
  const [businessAddress, setBusinessAddress] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest<UserProfile>("/users/me", { auth: true })
      .then((res) => {
        setName(res.data.name || "");
        setPhone(res.data.phone || "");
        setBusinessName(res.data.businessName || "");
        setBusinessDescription(res.data.businessDescription || "");
        setBusinessLogo(res.data.businessLogo || "");
        setBusinessAddress(res.data.businessAddress || "");
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await apiRequest("/users/me", {
        method: "PATCH",
        auth: true,
        body: JSON.stringify({
          name,
          phone,
          businessName,
          businessDescription,
          businessLogo,
          businessAddress,
        }),
      });
      toast.success("Business profile updated");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not save profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#102b24]">Business Profile</h1>
        <p className="mt-1 text-sm text-[#777d77]">
          This information appears alongside your published catering packages.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#eae8e1] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label>Personal Name</Label>
            <Input required value={name} onChange={(e) => setName(e.target.value)} />
          </div>
          <div className="space-y-1.5">
            <Label>Contact Number</Label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
        </div>
        <div className="space-y-1.5">
          <Label>Business Name</Label>
          <Input value={businessName} onChange={(e) => setBusinessName(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Business Logo / Image URL</Label>
          <Input type="url" value={businessLogo} onChange={(e) => setBusinessLogo(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Business Address</Label>
          <Input value={businessAddress} onChange={(e) => setBusinessAddress(e.target.value)} />
        </div>
        <div className="space-y-1.5">
          <Label>Business Description</Label>
          <Textarea
            rows={4}
            value={businessDescription}
            onChange={(e) => setBusinessDescription(e.target.value)}
          />
        </div>
        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Business Profile"}
        </Button>
      </form>

      <ChangePasswordCard />
    </div>
  );
}
