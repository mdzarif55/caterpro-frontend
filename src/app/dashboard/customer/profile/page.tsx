"use client";

import { Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { ChangePasswordCard } from "@/components/dashboard/change-password-card";
import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import { apiRequest } from "@/lib/api";
import type { UserProfile } from "@/types";

export default function CustomerProfilePage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [image, setImage] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    apiRequest<UserProfile>("/users/me", { auth: true })
      .then((res) => {
        setName(res.data.name || "");
        setEmail(res.data.email || "");
        setPhone(res.data.phone || "");
        setAddress(res.data.address || "");
        setImage(res.data.image || "");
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
        body: JSON.stringify({ name, phone, address, image }),
      });
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update profile");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="font-display text-3xl text-[#102b24]">Profile Settings</h1>
        <p className="mt-1 text-sm text-[#777d77]">
          Keep your contact information up to date for seamless catering coordination.
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="rounded-2xl border border-[#eae8e1] bg-white p-6 sm:p-8 space-y-5"
      >
        <div className="space-y-1.5">
          <Label>Email Address</Label>
          <Input value={email} disabled className="bg-[#faf8f3]" />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="name">Full Name</Label>
          <Input id="name" required value={name} onChange={(e) => setName(e.target.value)} />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="phone">Phone Number</Label>
          <Input
            id="phone"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+880 17XX-XXXXXX"
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="image">Profile Image URL</Label>
          <Input
            id="image"
            type="url"
            value={image}
            onChange={(e) => setImage(e.target.value)}
            placeholder="https://..."
          />
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="address">Address</Label>
          <Textarea
            id="address"
            rows={3}
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            placeholder="Your default delivery or event contact address"
          />
        </div>

        <Button type="submit" disabled={saving}>
          <Save className="h-4 w-4" />
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </form>

      <ChangePasswordCard />
    </div>
  );
}
